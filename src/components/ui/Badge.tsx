const styles: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700",
  confirmed: "bg-green-100 text-green-800",
  submitted: "bg-blue-100 text-blue-800",
  default: "bg-slate-100 text-slate-600",
};

export function Badge({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: keyof typeof styles | string;
}) {
  return (
    <span
      className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${styles[tone] ?? styles.default}`}
    >
      {children}
    </span>
  );
}
