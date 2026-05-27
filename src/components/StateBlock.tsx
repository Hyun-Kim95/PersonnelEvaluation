export function StateBlock({
  state,
  message,
  action,
}: {
  state: "loading" | "empty" | "error";
  message?: string;
  action?: React.ReactNode;
}) {
  const defaults = {
    loading: "불러오는 중…",
    empty: "데이터가 없습니다.",
    error: "오류가 발생했습니다.",
  };
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[var(--color-outline)] py-16 text-center">
      <p className="text-sm text-slate-500">{message ?? defaults[state]}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
