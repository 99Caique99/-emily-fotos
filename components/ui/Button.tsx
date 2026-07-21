"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import clsx from "clsx";

type Variante = "primary" | "accent" | "ghost" | "outline";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante;
  carregando?: boolean;
}

const classesPorVariante: Record<Variante, string> = {
  primary: "btn-primary",
  accent: "btn-accent",
  ghost: "btn-ghost",
  outline: "btn-outline",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variante = "primary", carregando, disabled, className, children, ...props }, ref) => {
    return (
      <button ref={ref} className={clsx(classesPorVariante[variante], className)} disabled={disabled || carregando} {...props}>
        {carregando && (
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
