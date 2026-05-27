import { Input } from "./Input";

export function FieldInput({
  label,
  ...props
}: { label: string } & React.ComponentProps<typeof Input>) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-slate-600">{label}</span>
      <Input {...props} />
    </label>
  );
}
