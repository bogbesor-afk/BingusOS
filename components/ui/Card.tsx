import { HTMLAttributes } from "react";

export default function Card({
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`border-border bg-surface rounded-xl border ${className}`}
      {...props}
    />
  );
}
