"use client";

import { logout } from "@/features/auth/actions/login";

export function LogoutButton() {
  return (
    <form action={logout}>
      <button
        type="submit"
        className="rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 px-4 py-1.5 text-sm text-slate-400 hover:text-white transition-all"
      >
        Salir
      </button>
    </form>
  );
}
