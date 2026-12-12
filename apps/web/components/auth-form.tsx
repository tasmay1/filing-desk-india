"use client";
import { useActionState, useState } from "react";
import { authenticate, googleSignIn } from "@/app/profile/actions";
export function AuthForm({
  ready,
  google,
}: {
  ready: boolean;
  google: boolean;
}) {
  const [mode, setMode] = useState("signin"),
    [state, action, pending] = useActionState(authenticate, {
      ok: false,
      message: "",
    });
  return (
    <>
      <div className="pills" style={{ marginBottom: 22 }}>
        {[
          ["signin", "Sign in"],
          ["signup", "Create account"],
        ].map(([v, n]) => (
          <button
            className="pill"
            key={v}
            aria-pressed={mode === v}
            onClick={() => setMode(v)}
          >
            {n}
          </button>
        ))}
      </div>
      <form className="form" action={action}>
        <input type="hidden" name="mode" value={mode} />
        <label>
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            disabled={!ready}
          />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={
              mode === "signup" ? "new-password" : "current-password"
            }
            minLength={8}
            maxLength={128}
            required
            disabled={!ready}
          />
        </label>
        <button
          className="button primary"
          type="submit"
          disabled={!ready || pending}
        >
          {pending
            ? "Please wait…"
            : mode === "signup"
              ? "Create account"
              : "Sign in"}
        </button>
        <p role="status">{state.message}</p>
      </form>
      {google && (
        <form action={googleSignIn} className="actions">
          <button disabled={!ready}>Continue with Google</button>
        </form>
      )}
    </>
  );
}
