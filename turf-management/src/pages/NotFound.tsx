import { Volleyball } from "lucide-react";
import { Link } from "react-router";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-3 p-6 text-center">
      <Volleyball className="size-14 text-primary" aria-hidden />
      <h1 className="text-5xl font-extrabold">404</h1>
      <p className="text-muted-foreground">This page is out of bounds.</p>
      <Link to="/login" className="flex min-h-11 items-center rounded-lg bg-primary px-5 text-sm text-primary-foreground">Go back home</Link>
    </main>
  );
}