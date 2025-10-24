'use client';

import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './firebase';

/**
 * Çoklu görseli Firebase Storage'a yükler ve indirilebilir URL'leri döner.
 * - Maksimum 5 dosya
 * - Sadece image/*
 * - Her biri ≤ 5MB
 */
export async function uploadFiles(files: File[], destPrefix: string): Promise<string[]> {
  if (!files?.length) return [];

  const limited = Array.from(files).slice(0, 5);
  const urls: string[] = [];

  for (const f of limited) {
    if (!f.type?.startsWith('image/')) {
      throw new Error('Sadece görsel yükleyebilirsiniz.');
    }
    if (f.size > 5 * 1024 * 1024) {
      throw new Error('Her bir dosya en fazla 5MB olabilir.');
    }

    const safeName = f.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${destPrefix}/${Date.now()}-${Math.random().toString(36).slice(2)}-${safeName}`;
    const fileRef = ref(storage, path);

    const snap = await uploadBytes(fileRef, f, { contentType: f.type });
    const url = await getDownloadURL(snap.ref);
    urls.push(url);
  }

  return urls;
}

// İstersen default import kullanabil diye:
export default uploadFiles;
