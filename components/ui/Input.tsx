'use client';
import type { DetailedHTMLProps, InputHTMLAttributes } from 'react';

type Props = DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>;

export default function Input(props: Props) {
  return (
    <input
      {...props}
      className={[
        'w-full rounded border border-white/20 bg-transparent p-2 placeholder:text-gray-500',
        props.className ?? '',
      ].join(' ')}
    />
  );
}
