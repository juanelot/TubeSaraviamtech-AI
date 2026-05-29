"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { resetPassword } from "@/features/auth/actions/reset-password";
import type { ActionResult } from "@/features/auth/types";

const initialState: ActionResult = { success: false, error: "" };

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    async (_prev: ActionResult, formData: FormData) => {
      formData.set("token", token);
      return resetPassword(formData);
    },
    initialState
  );

  useEffect(() => {
    if (state.success && state.redirectTo) {
      router.push(state.redirectTo);
    }
  }, [state, router]);

  const tokenErrors = ["TOKEN_INVALID", "TOKEN_EXPIRED", "TOKEN_USED"];
  const isTokenError = !state.success && tokenErrors.includes(state.error);

  if (isTokenError) {
    return (
      <div className="text-center space-y-4">
        <p className="text-red-400">
          {state.error === "TOKEN_USED"
            ? "This reset link has already been used."
            : state.error === "TOKEN_EXPIRED"
            ? "This reset link has expired."
            : "This reset link is invalid."}
        </p>
        <Link href="/forgot-password" className="text-violet-400 hover:text-violet-300 text-sm">
          Request a new link
        </Link>
      </div>
    );
  }

  const fields = (!state.success && state.fields) || {};

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-1">
          New password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
          placeholder="At least 8 characters"
        />
        {fields.password && <p className="mt-1 text-xs text-red-400">{fields.password}</p>}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full py-2 px-4 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
      >
        {pending ? "Resetting..." : "Set new password"}
      </button>
    </form>
  );
}
