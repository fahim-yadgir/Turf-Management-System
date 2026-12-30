import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { planSchema, type Plan } from "@/features/admin/subscriptions";

const inputs = [
  ["name", "Plan name", "text"],
  ["months", "Duration (months)", "number"],
  ["price", "Price (₹)", "number"],
  ["features", "Features", "text"],
] as const;

type Input = z.input<typeof planSchema>;
type Output = z.output<typeof planSchema>;

export default function PlanForm({ initial, onSave }: { initial?: Plan; onSave: (data: Output) => void }) {
  const { register, handleSubmit, formState: { errors } } = useForm<Input, unknown, Output>({
    resolver: zodResolver(planSchema),
    defaultValues: initial ?? { active: true },
  });

  return (
    <form onSubmit={handleSubmit(onSave)} noValidate className="space-y-3 text-sm font-medium">
      {inputs.map(([key, label, type]) => (
        <label key={key} className="block">
          {label}
          <input type={type} {...register(key)} className="mt-1 min-h-11 w-full rounded-lg border border-border bg-card px-3" />
          {errors[key] && <span className="text-xs text-destructive">{errors[key]?.message}</span>}
        </label>
      ))}
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" {...register("active")} className="size-5" /> Active plan
      </label>
      <button type="submit" className="min-h-11 w-full rounded-lg bg-primary text-primary-foreground">Save plan</button>
    </form>
  );
}