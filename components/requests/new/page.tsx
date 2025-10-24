'use client';
import { useState } from "react";
import CityDistrictSelect from "@/components/geo/CityDistrictSelect";
import { useToast } from "@/components/ui/Toast";
// ... firestore importların ...

export default function NewRequestPage() {
  const { show } = useToast();
  const [city, setCity] = useState<string | undefined>(undefined);
  const [district, setDistrict] = useState<string | null>(null);
  // ... diğer alanlar ...

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!city) { show("Lütfen şehir seçin.", { variant: "error" }); return; }
    // Firestore’a kaydet
    // await addDoc(colRef, { ..., city, district: district || null, createdAt: serverTimestamp() });
    show("İlan oluşturuldu.", { variant: "success" });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <CityDistrictSelect
        city={city}
        district={district}
        onChange={({ city, district }) => { setCity(city); setDistrict(district ?? null); }}
        requiredCity
        requiredDistrict={false}
      />
      {/* diğer alanlar */}
      <button className="rounded-lg bg-slate-900 px-4 py-2 text-white">Kaydet</button>
    </form>
  );
}
