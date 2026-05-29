"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerUser } from "@/features/auth/actions/register";
import { GoogleButton } from "@/features/auth/components/GoogleButton";
import type { ActionResult } from "@/features/auth/types";

const initialState: ActionResult = { success: false, error: "" };

const inputClass =
  "w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/60 focus:border-violet-500/50 transition-all";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(
    async (_prev: ActionResult, formData: FormData) => {
      return registerUser(formData);
    },
    initialState
  );

  const fields = (!state.success && state.fields) || {};

  return (
    <div className="space-y-5">
      <GoogleButton label="Registrarse con Google" />

      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-white/10" />
        <span className="text-xs text-slate-500">o con email</span>
        <div className="flex-1 h-px bg-white/10" />
      </div>

      <form action={formAction} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-slate-400 mb-1.5">
            Nombre
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            className={inputClass}
            placeholder="Tu nombre"
          />
          {fields.name && <p className="mt-1 text-xs text-red-400">{fields.name}</p>}
        </div>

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
          {fields.email && <p className="mt-1 text-xs text-red-400">{fields.email}</p>}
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
            minLength={8}
            className={inputClass}
            placeholder="Mínimo 8 caracteres"
          />
          {fields.password && <p className="mt-1 text-xs text-red-400">{fields.password}</p>}
        </div>

        {!state.success && state.error && state.error !== "VALIDATION_ERROR" && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {state.error === "EMAIL_EXISTS"
              ? "Ya existe una cuenta con este email."
              : state.error === "RATE_LIMITED"
              ? `Demasiados intentos. Intenta en ${state.retryAfter}s.`
              : "Algo salió mal. Intenta de nuevo."}
          </p>
        )}

        {state.success && (
          <p className="text-sm text-green-400 bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-2">
            Cuenta creada. Revisa tu email para verificar tu cuenta.
          </p>
        )}

        <button
          type="submit"
          disabled={pending || state.success}
          className="w-full py-2.5 px-4 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-all shadow-lg shadow-violet-600/20"
        >
          {pending ? "Creando cuenta..." : "Crear cuenta"}
        </button>

        <p className="text-center text-sm text-slate-500">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="text-violet-400 hover:text-violet-300 transition-colors">
            Iniciar sesión
          </Link>
        </p>
      </form>
    </div>
  );
}
