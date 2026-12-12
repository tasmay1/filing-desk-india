"use client";
import { useActionState, useState, useEffect } from "react";
import Script from "next/script";
import {
  verifyFactor,
  changePassword,
  authenticate,
  googleSignIn,
} from "@/app/profile/actions";
export function AuthForm({
  allowRegistration,
  ready,
  google,
  siteKey,
  nonce,
}: {
  allowRegistration: boolean;
  ready: boolean;
  google: boolean;
  siteKey?: string;
  nonce?: string;
}) {
  const [mode, setMode] = useState("signin"),
    [state, action, pending] = useActionState(authenticate, {
      ok: false,
      message: "",
    });
  useEffect(() => {
    if (!pending && siteKey)
      (
        window as Window & { turnstile?: { reset: () => void } }
      ).turnstile?.reset();
  }, [pending, siteKey]);
  return (
    <>
      <div className="pills" style={{ marginBottom: 22 }}>
        {[
          ["signin", "Sign in"],
          ...(allowRegistration ? [["signup", "Create account"]] : []),
          ["recover", "Forgot password"],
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
      {!allowRegistration && (
        <p className="notice">Registration is closed. You can browse without an account.</p>
      )}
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
        {mode !== "recover" && (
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
        )}
        {ready && siteKey && (
          <>
            <div className="cf-turnstile" data-sitekey={siteKey} />
            <Script
              nonce={nonce}
              src="https://challenges.cloudflare.com/turnstile/v0/api.js"
              strategy="afterInteractive"
            />
          </>
        )}
        <button
          className="button primary"
          type="submit"
          disabled={!ready || pending}
        >
          {pending
            ? "Please wait…"
            : mode === "recover"
              ? "Send recovery link"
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

export function SecurityForm({
  factor,
  verified,
  recovery,
}: {
  factor?: string;
  verified: boolean;
  recovery: boolean;
}) {
  const [auth, action, pending] = useActionState(
    async (_prev: Awaited<ReturnType<typeof verifyFactor>>, f: FormData) =>
      verifyFactor({ message: "" }, f),
    { message: "" },
  );
  const [status, change, busy] = useActionState(changePassword, {
    ok: false,
    message: "",
  });
  const id = factor || auth.factor;
  return (
    <>
      {!verified && (
        <form className="form" action={action}>
          <h3>Two-step verification</h3>
          {auth.secret && (
            <code data-testid="setup-key" style={{ overflowWrap: "anywhere" }}>
              {auth.secret}
            </code>
          )}
          {id ? (
            <>
              <input type="hidden" name="factor" value={id} />
              <label>
                Authenticator code
                <input
                  inputMode="numeric"
                  name="otp"
                  autoComplete="one-time-code"
                  required
                  pattern="[0-9]{6}"
                  maxLength={6}
                />
              </label>
              <button className="button primary" disabled={pending}>
                Verify code
              </button>
            </>
          ) : (
            <button
              className="button"
              name="setup"
              value="start"
              disabled={pending}
            >
              Set up authenticator
            </button>
          )}
          <p role="status">{auth.message}</p>
        </form>
      )}
      {verified && <p className="notice">Two-step verification complete.</p>}
      <details open={recovery}>
        <summary>Change password</summary>
        <form className="form" action={change}>
          <label>
            New password
            <input
              name="new_password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
            />
          </label>
          <label>
            Confirm new password
            <input
              name="repeat_password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
            />
          </label>
          <button className="button primary" disabled={busy}>
            Update password
          </button>
          <p role="status">{status.message}</p>
        </form>
      </details>
    </>
  );
}
