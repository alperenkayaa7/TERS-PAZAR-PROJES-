// lib/districts.ts
export type DistrictMap = Record<string, string[]>; // { "İstanbul": ["Kadıköy", ...], ... }

let cache: DistrictMap | null = null;

export async function loadDistricts(): Promise<DistrictMap> {
  if (cache) return cache;
  try {
    const res = await fetch("/data/tr-districts.json", { cache: "force-cache" });
    if (!res.ok) return (cache = {});
    const json = (await res.json()) as DistrictMap;
    // alfabetik sırala
    Object.keys(json).forEach((k) => json[k].sort((a, b) => a.localeCompare(b, "tr")));
    return (cache = json);
  } catch {
    return (cache = {});
  }
}
