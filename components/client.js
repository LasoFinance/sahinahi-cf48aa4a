"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function RateBox({ slug, name, signedIn, mine }) {
  const router = useRouter();
  const [verdict, setVerdict] = useState(mine?.verdict || null);
  const [review, setReview] = useState(mine?.review || "");
  const [state, setState] = useState({ busy: false, error: "", saved: !!mine });

  if (!signedIn) {
    return (
      <div className="rate rate-out">
        <p>Seen <em>{name}</em>? Sign in to call it Sahi or Nahi.</p>
        <a className="btn" href={`/account?next=/title/${slug}`}>Sign in to rate</a>
      </div>
    );
  }

  async function submit(e) {
    e.preventDefault();
    if (!verdict) { setState({ busy: false, error: "Pick Sahi or Nahi first.", saved: false }); return; }
    setState({ busy: true, error: "", saved: false });
    try {
      const res = await fetch("/api/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, verdict, review }),
      });
      const data = await res.json();
      if (!res.ok) { setState({ busy: false, error: data.error || "Could not save.", saved: false }); return; }
      setState({ busy: false, error: "", saved: true });
      router.refresh();
    } catch {
      setState({ busy: false, error: "Network problem. Your review is still here; try again.", saved: false });
    }
  }

  return (
    <form className="rate" onSubmit={submit}>
      <fieldset className="rate-pick">
        <legend>{mine ? "Your verdict" : "Your verdict on " + name}</legend>
        <button type="button" className={`pick pick-sahi ${verdict === "sahi" ? "on" : ""}`} aria-pressed={verdict === "sahi"} onClick={() => setVerdict("sahi")}>
          <span lang="hi">सही</span> Sahi
        </button>
        <button type="button" className={`pick pick-nahi ${verdict === "nahi" ? "on" : ""}`} aria-pressed={verdict === "nahi"} onClick={() => setVerdict("nahi")}>
          <span lang="hi">नहीं</span> Nahi
        </button>
      </fieldset>
      <label className="rate-text">
        <span>Short review <span className="muted">(optional, {280 - review.length} left)</span></span>
        <textarea value={review} maxLength={280} rows={3} onChange={(e) => setReview(e.target.value)} placeholder="What worked, what didn't" />
      </label>
      <div className="rate-actions">
        <button className="btn" type="submit" disabled={state.busy}>{state.busy ? "Saving" : mine ? "Update verdict" : "Post verdict"}</button>
        {state.saved && !state.busy && <span className="ok" role="status">Saved. Audience score updated.</span>}
        {state.error && <span className="err" role="alert">{state.error}</span>}
      </div>
    </form>
  );
}

export function AuthForm({ next }) {
  const router = useRouter();
  const [mode, setMode] = useState("signin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [state, setState] = useState({ busy: false, error: "" });
  const safeNext = typeof next === "string" && /^\/(?!\/)/.test(next) ? next : "/";

  async function submit(e) {
    e.preventDefault();
    setState({ busy: true, error: "" });
    try {
      const res = await fetch(mode === "signin" ? "/api/auth/login" : "/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) { setState({ busy: false, error: data.error || "Something went wrong." }); return; }
      router.push(safeNext);
      router.refresh();
    } catch {
      setState({ busy: false, error: "Network problem. Try again." });
    }
  }

  return (
    <form className="auth" onSubmit={submit}>
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={mode === "signin"} className={mode === "signin" ? "on" : ""} onClick={() => setMode("signin")}>Sign in</button>
        <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "on" : ""} onClick={() => setMode("signup")}>Create account</button>
      </div>
      <label>
        <span>Username</span>
        <input value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} autoComplete="username" required minLength={3} maxLength={24} pattern="[a-z0-9_]{3,24}" placeholder="e.g. filmi_fan" />
        {mode === "signup" && <small>3 to 24 lowercase letters, digits or _</small>}
      </label>
      <label>
        <span>Password</span>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "signin" ? "current-password" : "new-password"} required minLength={mode === "signup" ? 10 : 1} />
        {mode === "signup" && <small>At least 10 characters</small>}
      </label>
      {state.error && <p className="err" role="alert">{state.error}</p>}
      <button className="btn" type="submit" disabled={state.busy}>{state.busy ? "One moment" : mode === "signin" ? "Sign in" : "Create account"}</button>
    </form>
  );
}

export function SignOut() {
  const router = useRouter();
  return (
    <button className="linkbtn" onClick={async () => {
      await fetch("/api/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      router.refresh();
    }}>Sign out</button>
  );
}

// Submits the filter form when a select changes; the form still works without JS.
export function AutoSubmit({ children, className }) {
  return (
    <form className={className} action="/browse" method="get" onChange={(e) => {
      if (e.target.tagName === "SELECT" || e.target.type === "checkbox") e.currentTarget.requestSubmit();
    }}>
      {children}
    </form>
  );
}
