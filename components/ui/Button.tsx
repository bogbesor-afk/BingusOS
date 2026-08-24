import { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline";
  fullHeight?: boolean;
};

const variants = {
  primary: "bg-foreground text-surface hover:bg-[#1f1810] hover:shadow-[0_0_16px_-2px_var(--accent-glow)]",
  outline: "border-border text-muted hover:bg-foreground/[.05] border",
};

export default function Button({
  variant = "primary",
  fullHeight = false,
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`jarvis-tap ${fullHeight ? "h-full" : "h-10"} rounded-md px-4 text-sm font-medium transition-all disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
