'use client';
import type { ButtonHTMLAttributes, DetailedHTMLProps } from 'react';

type Variant = 'default' | 'primary' | 'danger';
type Size = 'sm' | 'md';

type Props = DetailedHTMLProps<ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export default function Button({ variant = 'default', size = 'md', className, ...rest }: Props) {
  const base = 'rounded border transition disabled:opacity-60 disabled:cursor-not-allowed';
  const variants: Record<Variant, string> = {
    default: 'border-white/20 hover:bg-white/5',
    primary: 'border-emerald-500 bg-emerald-600/20 hover:bg-emerald-600/30',
    danger: 'border-red-500 bg-red-600/20 hover:bg-red-600/30',
  };
  const sizes: Record<Size, string> = {
    sm: 'px-2 py-1 text-sm',
    md: 'px-3 py-2',
  };
  return (
    <button
      className={[base, variants[variant], sizes[size], className ?? ''].join(' ')}
      {...rest}
    />
  );
}
