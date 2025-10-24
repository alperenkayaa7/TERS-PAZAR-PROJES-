// components/form/MoneyInput.tsx
"use client";

import { useEffect, useMemo, useState } from "react";

type Props = {
  value?: number | null;              // dışarıdaki sayısal değer
  onChange?: (v: number | null) => void;
  min?: number;
  max?: number;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  name?: string;
  id?: string;
  autoFocus?: boolean;
};

/** TL girdisi (tam sayı). Yazarken 10.000 gibi formatlar, dışarıya number|null verir. */
export default function MoneyInput({
  value,
  onChange,
  min,
  max,
  placeholder = "10.000",
  className,
  disabled,
  name,
  id,
  autoFocus,
}: Props) {
  // Türkçe binlik ayırıcıyla formatlayıcı
  const nf = useMemo(
    () =>
      new Intl.NumberFormat("tr-TR", {
        maximumFractionDigits: 0,
        useGrouping: true,
      }),
    []
  );

  // Ekranda görünen metin
  const [text, setText] = useState("");

  // Prop -> iç state senkronu
  useEffect(() => {
    if (value === null || value === undefined || Number.isNaN(value)) {
      setText("");
    } else {
      const n = Math.max(0, Math.floor(value));
      setText(nf.format(n));
    }
  }, [value, nf]);

  // "12.500" => 12500
  const parse = (s: string): number | null => {
    const digits = s.replace(/\D+/g, ""); // rakam dışını at
    if (!digits) return null;
    let n = Number(digits);
    if (Number.isNaN(n)) return null;
    if (typeof min === "number") n = Math.max(min, n);
    if (typeof max === "number") n = Math.min(max, n);
    return n;
  };

  // Yazarken: yalnızca rakam/ayırıcıları kabul et
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const safe = raw.replace(/[^\d.,\s]/g, ""); // güvenli metin
    setText(safe);
    onChange?.(parse(safe));
  };

  // Odak kaybında normalize et
  const handleBlur = () => {
    const n = parse(text);
    setText(n === null ? "" : nf.format(n));
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      name={name}
      id={id}
      value={text}
      placeholder={placeholder}
      onChange={handleChange}
      onBlur={handleBlur}
      disabled={disabled}
      className={
        "w-full rounded border border-white/20 bg-transparent p-2 placeholder:text-gray-500" +
        (className ? ` ${className}` : "")
      }
      autoFocus={autoFocus}
    />
  );
}
