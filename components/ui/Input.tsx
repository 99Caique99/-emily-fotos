"use client";

import { InputHTMLAttributes, forwardRef } from "react";
import clsx from "clsx";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  erro?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ label, erro, className, id, ...props }, ref) => {
  const inputId = id ?? props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium uppercase tracking-wider text-ink-500">
          {label}
        </label>
      )}
      <input ref={ref} id={inputId} className={clsx("input-field", erro && "border-red-400 focus:ring-red-100", className)} {...props} />
      {erro && <p className="text-xs text-red-600">{erro}</p>}
    </div>
  );
});

Input.displayName = "Input";
