import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Heat } from "@/lib/radar/types";

export function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("text-xs font-medium tracking-widest text-sky uppercase", className)}>
      {children}
    </p>
  );
}

const tap = "transition-transform duration-150 ease-out active:not-disabled:scale-[0.96]";

export function Button({
  className,
  tone = "ghost",
  static: isStatic,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "ghost" | "brass" | "solid";
  static?: boolean;
}) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 px-3 text-sm font-medium",
        !isStatic && tap,
        tone === "brass" && "bg-brass text-ink hover:bg-brass/90",
        tone === "solid" && "bg-fg text-ink hover:bg-fg/90",
        tone === "ghost" && "border border-line bg-transparent text-fg hover:border-brass hover:text-brass",
        props.disabled && "opacity-40",
        className,
      )}
      {...props}
    />
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium tracking-widest text-muted uppercase">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}

export const controlClass =
  "min-h-11 w-full border border-line bg-surface px-3 text-sm text-fg outline-none";

export function HeatMarks({ value }: { value: Heat }) {
  return (
    <span className="inline-flex gap-1" aria-label={`Intensidad ${value} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={cn("h-1.5 w-3 rounded-full", n <= value ? "bg-sun" : "bg-line")}
        />
      ))}
    </span>
  );
}

export function Meter({ value }: { value: number }) {
  const width = Math.max(0, Math.min(100, value));
  return (
    <div className="h-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
      <div className="meter-fill h-1 rounded-full bg-sky" style={{ transform: `scaleX(${width / 100})` }} />
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  accent = false,
}: {
  label: string;
  value: string | number;
  hint: string;
  accent?: boolean;
}) {
  return (
    <div className="border border-line bg-surface px-4 py-4">
      <p className="text-xs font-medium tracking-widest text-muted uppercase">{label}</p>
      <p className={cn("mt-2 font-serif text-5xl leading-none tabular-nums", accent ? "text-sun" : "text-fg")}>
        {value}
      </p>
      <p className="mt-2 text-sm text-muted">{hint}</p>
    </div>
  );
}
