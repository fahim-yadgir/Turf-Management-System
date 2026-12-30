import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ownerSchema, plans, type Owner, type OwnerInput } from "@/features/admin/owners";

const field = "mt-1 min-h-11 w-full rounded-lg border border-border bg-card px-3";

const inputs = [
  ["business", "Business name", "text"],
  ["name", "Owner name", "text"],
  ["email", "Email", "email"],
  ["mobile", "Mobile number", "tel"],
  ["address", "Address", "text"],
] as const;

interface Props {
  initial?: Owner;
  readOnly?: boolean;
  onSave: (data: OwnerInput) => void;
}

export default function OwnerForm({ initial, readOnly, onSave }: Props) {
  const { register, handleSubmit, watch, formState: { errors } } = useForm<OwnerInput>({
    resolver: zodResolver(ownerSchema),
    defaultValues: { plan: "Monthly", ...initial, access: "invite", password: "" },
  });

  return (
    <form onSubmit={handleSubmit(onSave)} noValidate>
      <fieldset disabled={readOnly} className="space-y-3">
      {inputs.map(([key, label, type]) => (
        <label key={key} className="block text-sm font-medium">
          {label}
          <input type={type} {...register(key)} aria-invalid={!!errors[key]} className={field} />
          {errors[key] && <span className="text-xs text-destructive">{errors[key]?.message}</span>}
        </label>
      ))}
      <label className="block text-sm font-medium">
        Subscription plan
        <select {...register("plan")} className={field}>
          {plans.map((p) => <option key={p}>{p}</option>)}
        </select>
      </label>
      {!initial && (
        <label className="block text-sm font-medium">
          Account access
          <select {...register("access")} className={field}>
            <option value="invite">Send an invitation</option>
            <option value="password">Set a password</option>
          </select>
        </label>
      )}
      {!initial && watch("access") === "password" && (
        <label className="block text-sm font-medium">
          Password
          <input type="password" autoComplete="new-password" {...register("password")} className={field} />
          {errors.password && <span className="text-xs text-destructive">{errors.password.message}</span>}
        </label>
      )}
      {!readOnly && <button type="submit" className="min-h-11 w-full rounded-lg bg-primary font-medium text-primary-foreground">
        {initial ? "Save changes" : "Add owner"}
      </button>}
      </fieldset>
    </form>
  );
}