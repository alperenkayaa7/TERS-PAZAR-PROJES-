export const fmtMoney = (v?: number | null) =>
    typeof v === 'number' && Number.isFinite(v)
      ? v.toLocaleString('tr-TR', { maximumFractionDigits: 0 })
      : '';
  
  export const parseMoney = (s: string) => {
    const n = Number(String(s).replace(/[^\d]/g, ''));
    return Number.isFinite(n) ? n : NaN;
  };
  