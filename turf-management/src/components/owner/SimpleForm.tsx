import type { FormEvent } from "react";
import type { Row } from "@/features/owner/data";

export type Field = [name: string, label: string, type?: string, required?: boolean];
export const input = "mt-1 min-h-11 w-full rounded-lg border border-border bg-card px-3";
export const primary = "min-h-11 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-40";
export const button = "min-h-11 rounded-lg border border-border px-3 text-sm hover:bg-muted";

export default function SimpleForm({ fields, values, onSave }: { fields: Field[]; values: Row; onSave: (data: Row) => void }) {
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Row;
    onSave({ ...values, ...data });
  }
  return (
    <form onSubmit={submit} className="grid gap-2 sm:grid-cols-2">
      {fields.map(([name, label, type = "text", required]) => (
        <label key={name} className="text-sm font-medium">
          {label}
          <input name={name} type={type} required={required} min={type === "number" ? 0 : undefined} defaultValue={values[name]} className={input} />
        </label>
      ))}
      <button type="submit" className={`${primary} sm:col-span-2`}>Save</button>
    </form>
  );
}