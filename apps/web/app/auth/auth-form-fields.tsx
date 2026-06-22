import React from "react";
import type { ComponentProps, ReactElement } from "react";

type FieldProps = ComponentProps<"input"> & {
  label: string;
};

export function Field({ label, id, className, ...props }: FieldProps): ReactElement {
  return (
    <label className="block text-sm font-semibold text-slate-800" htmlFor={id}>
      {label}
      <input
        id={id}
        className={`mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 ${className ?? ""}`}
        {...props}
      />
    </label>
  );
}

export function SubmitButton({ children, disabled }: { children: string; disabled: boolean }): ReactElement {
  return (
    <button
      className="w-full rounded-2xl bg-slate-950 px-4 py-3 font-bold text-white shadow-lg shadow-slate-900/15 transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
      disabled={disabled}
      type="submit"
    >
      {children}
    </button>
  );
}

export function StatusMessage({ message, tone }: { message: string; tone: "success" | "error" }): ReactElement {
  const className = tone === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-800";
  return <p className={`rounded-2xl border px-4 py-3 text-sm ${className}`}>{message}</p>;
}
