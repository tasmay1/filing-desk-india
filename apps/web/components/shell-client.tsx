import type { ReactNode } from "react";
import { Info } from "lucide-react";
export function Empty({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="empty">
      <Info size={22} />
      <h2>{title}</h2>
      <div>{children}</div>
    </div>
  );
}
