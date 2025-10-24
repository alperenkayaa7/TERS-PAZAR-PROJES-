// lib/user.ts
import { db } from "@/lib/firebase";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  type DocumentData,
} from "firebase/firestore";

export type UserRole = "buyer" | "seller" | "both";

export type UserProfile = {
  uid: string;
  email?: string | null;
  displayName?: string | null;
  photoURL?: string | null;
  phoneNumber?: string | null;
  phoneVerified?: boolean;
  city?: string | null;
  role?: UserRole;         // varsayılan "buyer" (aşağıda ensureUserDoc içinde)
  createdAt?: Date;        // Firestore Timestamp -> Date çevrilmiş olarak dönecek
};

// ---- Okuma ----
export async function getProfile(uid: string): Promise<UserProfile | null> {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;

  const d = snap.data() as DocumentData;
  return {
    uid,
    email: (d.email ?? null) as string | null,
    displayName: (d.displayName ?? null) as string | null,
    photoURL: (d.photoURL ?? null) as string | null,
    phoneNumber: (d.phoneNumber ?? null) as string | null,
    phoneVerified: Boolean(d.phoneVerified),
    city: (d.city ?? null) as string | null,
    role: (d.role ?? "buyer") as UserRole,
    createdAt: d.createdAt?.toDate?.() ?? undefined,
  };
}

// ---- İlk kullanıcı dökümanı ----
export async function ensureUserDoc(
  uid: string,
  email?: string | null,
  displayName?: string | null,
  photoURL?: string | null
): Promise<void> {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      email: email ?? null,
      displayName: displayName ?? null,
      photoURL: photoURL ?? null,
      phoneNumber: null,
      phoneVerified: false,
      city: null,
      role: "buyer" as UserRole,
      createdAt: serverTimestamp(),
    });
  }
}

// ---- Kısmi profil güncelleme ----
// Saveable alanları genişlettik: telefon bilgilerini de kabul eder.
type SaveableFields =
  | "displayName"
  | "city"
  | "role"
  | "photoURL"
  | "phoneNumber"
  | "phoneVerified";

export async function saveProfile(
  uid: string,
  data: Partial<Pick<UserProfile, SaveableFields>>
): Promise<void> {
  const ref = doc(db, "users", uid);
  await updateDoc(ref, data);
}

// ---- Telefonu güncellemek için yardımcı (istersen bunu kullan) ----
export async function updateUserPhone(
  uid: string,
  phoneNumber: string,
  verified: boolean
): Promise<void> {
  const ref = doc(db, "users", uid);
  await updateDoc(ref, { phoneNumber, phoneVerified: verified });
}
