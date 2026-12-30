import { z } from "zod";

export const plans = ["Monthly", "Quarterly", "Yearly"] as const;

const baseSchema = z.object({
  business: z.string().trim().min(2, "Enter the business name"),
  name: z.string().trim().min(2, "Enter the owner name"),
  email: z.string().trim().email("Enter a valid email"),
  mobile: z.string().regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number"),
  address: z.string().trim().min(5, "Enter the address"),
  plan: z.enum(plans),
});

export const ownerSchema = baseSchema
  .extend({ access: z.enum(["invite", "password"]), password: z.string().optional() })
  .refine((d) => d.access === "invite" || (d.password?.length ?? 0) >= 8, {
    message: "Use at least 8 characters",
    path: ["password"],
  });

export type OwnerInput = z.infer<typeof ownerSchema>;
export type Owner = z.infer<typeof baseSchema> & { id: string; active: boolean };

// Sample data. Replace with API calls later.
export const sampleOwners: Owner[] = [
  { id: "1", business: "Green Arena", name: "Rahul Patil", email: "rahul@example.com", mobile: "9000000001", address: "Pimpri, Pune", plan: "Yearly", active: true },
  { id: "2", business: "Kick Off Turf", name: "Sameer Shaikh", email: "sameer@example.com", mobile: "9000000002", address: "Wakad, Pune", plan: "Quarterly", active: true },
  { id: "3", business: "PlayBox Sports", name: "Neha Joshi", email: "neha@example.com", mobile: "9000000003", address: "Baner, Pune", plan: "Monthly", active: false },
];