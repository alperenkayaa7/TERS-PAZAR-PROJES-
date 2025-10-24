// lib/conditions.ts
export const CONDITIONS = [
    { key: "new", label: "Sıfır" },
    { key: "used", label: "İkinci El" },
  ] as const;
  
  export type Condition = typeof CONDITIONS[number]["key"];
  