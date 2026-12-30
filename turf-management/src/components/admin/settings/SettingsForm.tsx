import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

export interface Field { name: string; label: string; type?: string }

interface Props {
  fields: Field[];
  schema: z.ZodType<Record<string, string>, z.ZodTypeDef, Record<string, string>>;
  values: Record<string, string>;
  submit: string;
  onSave: (data: Record<string, string>) => void;
}

export default function SettingsForm({ fields, schema, values, submit, onSave }: Props) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Record<string, string>>({
    resolver: zodResolver(schema),
    defaultValues: values,
  });

  return (
    <form noValidate className="space-y-3"
      onSubmit={handleSubmit((data) => { onSave(data); reset(submit === "Change password" ? values : data); })}>
      {fields.map(({ name, label, type = "text" }) => (
        <label key={name} className="block text-sm font-medium">
          {label}
          <input type={type} {...register(name)} className="mt-1 min-h-11 w-full rounded-lg border border-border bg-card px-3" />
          {errors[name] && <span className="text-xs text-destructive">{errors[name]?.message}</span>}
        </label>
      ))}
      <button type="submit" className="min-h-11 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">{submit}</button>
    </form>
  );
}