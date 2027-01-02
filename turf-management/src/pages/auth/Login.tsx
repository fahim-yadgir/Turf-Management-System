import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Volleyball } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { Navigate } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import { loggedIn, saveSession, type User } from "@/features/auth/authSlice";
import type { RootState } from "@/store";

// Demo accounts only. The backend must do the real check.
const accounts: (User & { email: string; mobile: string; password: string })[] = [
  { id: "a1", name: "Admin", role: "super_admin", email: "admin@turf.com", mobile: "9000000000", password: "Admin@123" },
  { id: "o1", name: "Rahul Patil", role: "turf_owner", email: "owner@turf.com", mobile: "9000000001", password: "Owner@123" },
];

const schema = z.object({
  login: z.string().trim().refine((v) => /^[6-9]\d{9}$/.test(v) || z.string().email().safeParse(v).success, "Enter a valid email or 10-digit mobile number"),
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean(),
});
type Input = z.infer<typeof schema>;

const field = "mt-1 min-h-11 w-full rounded-lg border border-border bg-card px-3";

export default function Login() {
  const user = useSelector((s: RootState) => s.auth.user);
  const dispatch = useDispatch();
  const [show, setShow] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Input>({
    resolver: zodResolver(schema),
    defaultValues: { login: "", password: "", remember: true },
  });

  if (user) return <Navigate to={user.role === "super_admin" ? "/admin/dashboard" : "/owner/dashboard"} replace />;

  async function submit({ login, password, remember }: Input) {
    await new Promise((done) => setTimeout(done, 600)); // stands in for the API call
    const found = accounts.find((a) => (a.email === login.toLowerCase() || a.mobile === login) && a.password === password);
    if (!found) return void toast.error("Wrong email, mobile number or password");
    const session: User = { id: found.id, name: found.name, role: found.role };
    saveSession(session, remember);
    dispatch(loggedIn(session));
    toast.success(`Welcome, ${found.name}`);
  }

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <form noValidate onSubmit={handleSubmit(submit)} className="w-full max-w-sm space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary text-primary-foreground"><Volleyball className="size-6" aria-hidden /></span>
          <h1 className="mt-3 text-xl font-semibold">Turf Management</h1>
          <p className="text-sm text-muted-foreground">Log in to your account</p>
        </div>
        <label className="block text-sm font-medium">
          Email or mobile number
          <input autoComplete="username" {...register("login")} className={field} />
          {errors.login && <span className="text-xs text-destructive">{errors.login.message}</span>}
        </label>
        <div className="text-sm font-medium">
          <label htmlFor="password">Password</label>
          <div className="relative">
            <input id="password" type={show ? "text" : "password"} autoComplete="current-password" {...register("password")} className={`${field} pr-12`} />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-0 top-1 grid size-11 place-items-center">
              {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
          {errors.password && <span className="text-xs text-destructive">{errors.password.message}</span>}
        </div>
        <div className="flex items-center justify-between text-sm">
          <label className="flex min-h-11 items-center gap-2"><input type="checkbox" {...register("remember")} /> Remember me</label>
          <button type="button" className="min-h-11 text-primary" onClick={() => toast.info("Please contact the admin to reset your password")}>Forgot password?</button>
        </div>
        <button type="submit" disabled={isSubmitting} className="min-h-11 w-full rounded-lg bg-primary font-medium text-primary-foreground disabled:opacity-60">
          {isSubmitting ? "Logging in..." : "Log in"}
        </button>
      </form>
    </main>
  );
}