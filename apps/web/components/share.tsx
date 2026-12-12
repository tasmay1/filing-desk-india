"use client";
import { Share2 } from "lucide-react";
import { useState } from "react";
export function Share({
  title,
  card,
}: {
  title: string;
  card?: { source: string; published: string };
}) {
  const [message, setMessage] = useState("");
  function download() {
    if (!card?.source) return;
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext("2d");
    if (!ctx) return setMessage("Card generation unavailable.");
    ctx.fillStyle = "#0c2037";
    ctx.fillRect(0, 0, 1200, 630);
    ctx.fillStyle = "#5cdabe";
    ctx.font = "bold 34px sans-serif";
    ctx.fillText("Filing Desk India", 64, 83);
    ctx.font = "bold 52px sans-serif";
    const lines = [""];
    for (const word of title.trim().split(/\s+/)) {
      const line = (lines.at(-1) + " " + word).trim();
      if (ctx.measureText(line).width > 1050 && lines.at(-1)) lines.push(word);
      else lines[lines.length - 1] = line;
    }
    ctx.fillStyle = "#fff";
    lines
      .slice(0, 5)
      .forEach((line, n) =>
        ctx.fillText(
          line + (n === 4 && lines.length > 5 ? "…" : ""),
          64,
          180 + n * 66,
          1060,
        ),
      );
    ctx.fillStyle = "#c2d0df";
    ctx.font = "28px sans-serif";
    ctx.fillText(card.source + " · " + card.published, 64, 522, 1060);
    ctx.fillText(location.host + location.pathname, 64, 578, 1060);
    const link = document.createElement("a");
    link.download = "filing-desk.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }
  async function share() {
    try {
      if (navigator.share)
        await navigator.share({
          title,
          url: location.origin + location.pathname,
        });
      else {
        await navigator.clipboard.writeText(
          location.origin + location.pathname,
        );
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
      {card?.source && <button onClick={download}>Download news card</button>}
      <span role="status">{message}</span>
    </div>
  );
}
