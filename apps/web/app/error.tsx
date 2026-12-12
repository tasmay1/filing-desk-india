"use client";
import Link from "next/link";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="width policy">
      <h1>The desk is temporarily unavailable</h1>
      <p>Your request could not be completed. Try again in a moment.</p>
      <div className="actions">
        <button onClick={reset}>Try again</button>
        <Link href="/">Return to the desk</Link>
      </div>
    </main>
  );
}
