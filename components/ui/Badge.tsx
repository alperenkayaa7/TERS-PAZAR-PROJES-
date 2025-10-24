'use client';
export default function Badge({
  children,
  color = "gray",
}: {
  children: React.ReactNode;
  color?: "green" | "yellow" | "gray";
}) {
  const styles = {
    green: "border-emerald-600/50 bg-emerald-600/10 text-emerald-300",
    yellow: "border-yellow-600/50 bg-yellow-600/10 text-yellow-300",
    gray: "border-white/20 text-gray-300",
  } as const;
  return <span className={`text-xs rounded border px-2 py-0.5 ${styles[color]}`}>{children}</span>;
}
