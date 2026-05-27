import type { SelectHTMLAttributes } from "react";

export function Select({
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`rounded-lg border border-[var(--color-outline)] px-3 py-2 text-sm dark:bg-slate-800 ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}
