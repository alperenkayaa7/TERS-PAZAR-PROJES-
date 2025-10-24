// lib/colors.ts
export const COLORS = [
    "Siyah","Beyaz","Gri","Gümüş","Altın",
    "Mavi","Kırmızı","Yeşil","Sarı","Turuncu",
    "Mor","Pembe","Kahverengi","Bej","Şeffaf",
  ] as const;
  
  export type ColorName = typeof COLORS[number];
  