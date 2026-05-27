import type { InputHTMLAttributes } from "react";

export function Input({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full rounded-lg border border-[var(--color-outline)] px-3 py-2 text-sm dark:bg-slate-800 ${className}`}
      {...props}
    />
  );
}
