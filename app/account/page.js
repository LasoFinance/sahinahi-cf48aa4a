import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { AuthForm } from "@/components/client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in" };

export default async function Account({ searchParams }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" && /^\/(?!\/)/.test(sp.next) ? sp.next : "/";
  if (await currentUser()) redirect(next);
  return (
    <div className="wrap narrow">
      <h1 className="page-title">Your verdicts count</h1>
      <p className="muted">Make an account to call titles Sahi or Nahi. Your verdict goes straight into the audience score.</p>
      <AuthForm next={next} />
    </div>
  );
}
