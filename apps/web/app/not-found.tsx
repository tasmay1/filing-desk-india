import Link from "next/link";
export default function NotFound() {
  return (
    <main className="width policy">
      <h1>This page isn’t available</h1>
      <p>
        The story or IPO may have been withdrawn or the address may have
        changed.
      </p>
      <div className="actions">
        <Link href="/">Return to the desk</Link>
        <Link href="/news">Browse news</Link>
      </div>
    </main>
  );
}
