import { CircuitBoard, Leaf, Container } from "lucide-react";
export function Issuer({ name }: { name: string }) {
  const Icon =
    name === "Aranya Renewables"
      ? Leaf
      : name === "Meridian Circuits"
        ? CircuitBoard
        : name === "Nilaya Logistics"
          ? Container
          : null;
  return (
    <span
      aria-hidden="true"
      className="issuer"
      data-tone={
        Icon === Leaf ? 0 : Icon === Container ? 1 : name.charCodeAt(0) % 3
      }
    >
      {Icon ? (
        <Icon size={21} />
      ) : (
        name
          .split(/\s+/)
          .slice(0, 2)
          .map((s) => s[0])
          .join("")
      )}
    </span>
  );
}
export function DateTile({ date }: { date: string }) {
  const d = new Date(date);
  return (
    <time className="day-tile" dateTime={date}>
      <b>
        {d.toLocaleString("en-IN", {
          day: "2-digit",
          timeZone: "Asia/Kolkata",
        })}
      </b>
      {d.toLocaleString("en-IN", { month: "short", timeZone: "Asia/Kolkata" })}
    </time>
  );
}
