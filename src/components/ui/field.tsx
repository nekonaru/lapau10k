import type { ComponentProps, ReactNode } from "react";

const controlClasses =
  "w-full rounded-xl border border-brown/20 bg-white px-4 py-2.5 text-sm text-brown placeholder:text-brown/50 transition-colors focus:border-orange-deep focus:outline-none focus:ring-2 focus:ring-orange/20 disabled:opacity-60";

export function Field({
  label,
  hint,
  htmlFor,
  children,
  required,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-brown">
        {label}
        {required ? <span className="text-orange-deep"> *</span> : null}
      </label>
      {children}
      {hint ? <p className="text-xs text-brown/60">{hint}</p> : null}
    </div>
  );
}

export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return <input className={`${controlClasses} ${className}`} {...props} />;
}

export function Textarea({
  className = "",
  ...props
}: ComponentProps<"textarea">) {
  return (
    <textarea className={`${controlClasses} min-h-24 ${className}`} {...props} />
  );
}

export function Select({ className = "", ...props }: ComponentProps<"select">) {
  return <select className={`${controlClasses} ${className}`} {...props} />;
}

export function Checkbox({
  label,
  className = "",
  ...props
}: ComponentProps<"input"> & { label: string }) {
  return (
    <label className={`flex items-start gap-2 text-sm ${className}`}>
      <input
        type="checkbox"
        className="mt-0.5 h-4 w-4 rounded border-brown/30 accent-orange-deep"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}
