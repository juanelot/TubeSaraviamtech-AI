"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginWithCredentials } from "@/features/auth/actions/login";
import { GoogleButton } from "@/features/auth/components/GoogleButton";
import type { ActionResult } from "@/features/auth/types";

const initialState: ActionResult = { success: false, error: "" };

const inputClass =
  "w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/60 focus:border-violet-500/50 transition-all";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(
    async (_prev: ActionResult, formData: FormData) => {
      return loginWithCredentials(formData);
    },
    initialState
  );

  return (
    <div className="space-y-5">
      <GoogleButton />

      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-white/10" />
        <span className="text-xs text-slate-500">o continúa con email</span>
        <div className="flex-1 h-px bg-white/10" />
      </div>

      <form action={formAction} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-400 mb-1.5">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className={inputClass}
            placeholder="tu@email.com"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-slate-400 mb-1.5">
            Contraseña
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            className={inputClass}
            placeholder="Tu contraseña"
          />
        </div>

        {!state.success && state.error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {state.error === "RATE_LIMITED"
              ? `Demasiados intentos. Intenta en ${state.retryAfter}s.`
              : "Email o contraseña incorrectos."}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full py-2.5 px-4 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-all shadow-lg shadow-violet-600/20"
        >
          {pending ? "Ingresando..." : "Iniciar sesión"}
        </button>

        <div className="flex items-center justify-between text-sm">
          <Link href="/forgot-password" className="text-slate-500 hover:text-violet-400 transition-colors">
            ¿Olvidaste tu contraseña?
          </Link>
          <Link href="/register" className="text-violet-400 hover:text-violet-300 transition-colors">
            Crear cuenta
          </Link>
        </div>
      </form>
    </div>
  );
}
