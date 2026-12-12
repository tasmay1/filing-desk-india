"use client";
import { Share2 } from "lucide-react";
import { useState } from "react";
export function Share({ title }: { title: string }) {
  const [message, setMessage] = useState("");
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        setMessage("Link copied.");
      }
    } catch {
      setMessage(
        "Sharing unavailable or cancelled. You can copy the page address.",
      );
    }
  }
  return (
    <div className="actions">
      <button onClick={share}>
        <Share2 size={15} />
        Share this page
      </button>
      <span role="status">{message}</span>
    </div>
  );
}
