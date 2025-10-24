// functions/src/index.ts
import { onCall } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { initializeApp } from "firebase-admin/app";
import {
  getFirestore,
  FieldValue,
  DocumentReference,
  Transaction,
} from "firebase-admin/firestore";
import * as admin from "firebase-admin";

initializeApp();
const db = getFirestore();

/* ===== Types ===== */
type OfferStatus = "pending" | "accepted" | "rejected" | "withdrawn" | "edited";

interface UpsertOfferInput {
  requestId: string;
  price: number;
  etaDays: number;
}
interface UpsertOfferOutput {
  ok: true;
  offerId: string;
}

interface AcceptOfferInput {
  offerId: string;
}
interface SimpleOutput {
  ok: boolean;
}

/* ===== Helpers ===== */

async function getUserPhoneVerified(uid: string): Promise<boolean> {
  const snap = await db.collection("users").doc(uid).get();
  if (!snap.exists) return false;
  const data = snap.data()!;
  return Boolean(data.phoneVerified);
}

async function getUserDisplayName(uid: string): Promise<string | null> {
  const uDoc = await db.collection("users").doc(uid).get();
  if (uDoc.exists && typeof uDoc.data()?.displayName === "string") {
    return uDoc.data()!.displayName as string;
  }
  try {
    const authUser = await admin.auth().getUser(uid);
    return authUser.displayName ?? null;
  } catch {
    return null;
  }
}

async function ensureConversation(
  buyerId: string,
  sellerId: string,
  requestId: string,
  tx: Transaction
): Promise<DocumentReference> {
  const convRef = db.collection("conversations").doc();
  tx.set(convRef, {
    members: [buyerId, sellerId],
    requestId,
    createdAt: FieldValue.serverTimestamp(),
    lastMessageAt: FieldValue.serverTimestamp(),
  });
  return convRef;
}

/* ===== Cloud Functions ===== */

/**
 * Teklif oluştur / güncelle (upsert)
 * - Aynı sellerId + requestId varsa: price, etaDays güncellenir, status=edited
 * - Yoksa yeni pending teklif oluşturulur (offersCount +1)
 */
export const createOffer = onCall(async (request) => {
  const uid = request.auth?.uid;
  if (!uid) throw new Error("UNAUTHENTICATED");

  const data = request.data as UpsertOfferInput;
  const { requestId, price, etaDays } = data;
  if (!requestId || typeof price !== "number" || typeof etaDays !== "number") {
    throw new Error("INVALID_ARGUMENT");
  }

  const reqRef = db.collection("buyerRequests").doc(requestId);

  const { offerId } = await db.runTransaction(async (tx) => {
    const reqSnap = await tx.get(reqRef);
    if (!reqSnap.exists) throw new Error("NOT_FOUND");
    const reqData = reqSnap.data()!;
    if ((reqData.status ?? "open") !== "open")
      throw new Error("FAILED_PRECONDITION: request closed");
    if (String(reqData.ownerId) === uid)
      throw new Error("PERMISSION_DENIED: cannot bid own request");

    const sellerVerified = await getUserPhoneVerified(uid);
    const sellerDisplayName = await getUserDisplayName(uid);
    const requestOwnerId = String(reqData.ownerId);

    // Var mı?
    const existingSnap = await tx.get(
      db
        .collection("offers")
        .where("requestId", "==", requestId)
        .where("sellerId", "==", uid)
        .limit(1)
    );

    const now = FieldValue.serverTimestamp();

    if (existingSnap.empty) {
      const offerRef = db.collection("offers").doc();
      tx.set(offerRef, {
        requestId,
        requestOwnerId, // denormalize
        sellerId: uid,
        sellerDisplayName: sellerDisplayName ?? null,
        price,
        etaDays,
        status: "pending" as OfferStatus,
        sellerVerified,
        createdAt: now,
        updatedAt: now,
      });
      tx.update(reqRef, {
        offersCount: FieldValue.increment(1),
        updatedAt: now,
      });
      return { offerId: offerRef.id };
    } else {
      const ref = existingSnap.docs[0].ref;
      tx.update(ref, {
        price,
        etaDays,
        status: "edited" as OfferStatus,
        sellerVerified,
        sellerDisplayName: sellerDisplayName ?? null,
        updatedAt: now,
      });
      tx.update(reqRef, { updatedAt: now });
      return { offerId: ref.id };
    }
  });

  logger.info("Offer upsert", { requestId, sellerId: uid, offerId });
  const out: UpsertOfferOutput = { ok: true, offerId };
  return out;
});

/** Teklif kabul etme (ilan sahibi) */
export const acceptOffer = onCall(async (request) => {
  const uid = request.auth?.uid;
  if (!uid) throw new Error("UNAUTHENTICATED");

  const { offerId } = request.data as AcceptOfferInput;
  if (!offerId) throw new Error("INVALID_ARGUMENT");

  const offerRef = db.collection("offers").doc(offerId);

  let requestId = "";
  let buyerId = "";
  let sellerId = "";

  const convRef = await db.runTransaction(async (tx) => {
    const offerSnap = await tx.get(offerRef);
    if (!offerSnap.exists) throw new Error("NOT_FOUND: offer");

    const offer = offerSnap.data()!;
    if ((offer.status as OfferStatus) === "accepted")
      throw new Error("FAILED_PRECONDITION: already accepted");
    if ((offer.status as OfferStatus) === "withdrawn")
      throw new Error("FAILED_PRECONDITION: withdrawn");
    requestId = String(offer.requestId);
    sellerId = String(offer.sellerId);

    const reqRef = db.collection("buyerRequests").doc(requestId);
    const reqSnap = await tx.get(reqRef);
    if (!reqSnap.exists) throw new Error("NOT_FOUND: request");

    const req = reqSnap.data()!;
    buyerId = String(req.ownerId);
    if (buyerId !== uid) throw new Error("PERMISSION_DENIED");

    tx.update(offerRef, {
      status: "accepted" as OfferStatus,
      acceptedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    tx.update(reqRef, {
      status: "closed",
      acceptedOfferId: offerId,
      updatedAt: FieldValue.serverTimestamp(),
    });

    const cRef = await ensureConversation(buyerId, sellerId, requestId, tx);
    return cRef;
  });

  await db.collection("messages").add({
    conversationId: convRef.id,
    senderId: buyerId,
    text: "Teklifinizi kabul ettim, detayları konuşalım.",
    createdAt: FieldValue.serverTimestamp(),
  });

  logger.info("Offer accepted", { offerId, requestId, convId: convRef.id });
  const out: SimpleOutput = { ok: true };
  return out;
});

/** Teklif reddetme (ilan sahibi) */
export const rejectOffer = onCall(async (request) => {
  const uid = request.auth?.uid;
  if (!uid) throw new Error("UNAUTHENTICATED");

  const { offerId } = request.data as AcceptOfferInput;
  if (!offerId) throw new Error("INVALID_ARGUMENT");

  const offerRef = db.collection("offers").doc(offerId);

  await db.runTransaction(async (tx) => {
    const offerSnap = await tx.get(offerRef);
    if (!offerSnap.exists) throw new Error("NOT_FOUND: offer");
    const offer = offerSnap.data()!;
    if ((offer.status as OfferStatus) !== "pending" && (offer.status as OfferStatus) !== "edited")
      throw new Error("FAILED_PRECONDITION: not actionable");

    const reqRef = db.collection("buyerRequests").doc(String(offer.requestId));
    const reqSnap = await tx.get(reqRef);
    if (!reqSnap.exists) throw new Error("NOT_FOUND: request");
    const req = reqSnap.data()!;
    if (String(req.ownerId) !== uid) throw new Error("PERMISSION_DENIED");

    tx.update(offerRef, {
      status: "rejected" as OfferStatus,
      rejectedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  });

  logger.info("Offer rejected", { offerId });
  const out: SimpleOutput = { ok: true };
  return out;
});

/** Teklifi geri çekme (satıcı) */
export const withdrawOffer = onCall(async (request) => {
  const uid = request.auth?.uid;
  if (!uid) throw new Error("UNAUTHENTICATED");

  const { offerId } = request.data as AcceptOfferInput;
  if (!offerId) throw new Error("INVALID_ARGUMENT");

  const offerRef = db.collection("offers").doc(offerId);

  await db.runTransaction(async (tx) => {
    const offerSnap = await tx.get(offerRef);
    if (!offerSnap.exists) throw new Error("NOT_FOUND: offer");
    const offer = offerSnap.data()!;
    const st = offer.status as OfferStatus;
    if (st !== "pending" && st !== "edited")
      throw new Error("FAILED_PRECONDITION: not pending/edited");
    if (String(offer.sellerId) !== uid) throw new Error("PERMISSION_DENIED");

    tx.update(offerRef, {
      status: "withdrawn" as OfferStatus, // <-- artık withdrawn
      withdrawnAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  });

  logger.info("Offer withdrawn", { offerId });
  const out: SimpleOutput = { ok: true };
  return out;
});
