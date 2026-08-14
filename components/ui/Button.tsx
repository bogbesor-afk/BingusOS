import { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline";
  fullHeight?: boolean;
};

const variants = {
  primary:
    "bg-foreground text-background hover:bg-[#383838] dark:hover:bg-[#ccc] dark:hover:shadow-[0_0_16px_-2px_var(--accent-glow)]",
  outline:
    "border border-black/[.08] text-zinc-600 hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-100 dark:hover:bg-[#1a1a1a]",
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
