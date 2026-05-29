"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestPasswordReset } from "@/features/auth/actions/reset-password";
import type { ActionResult } from "@/features/auth/types";

const initialState: ActionResult = { success: false, error: "" };

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(
    async (_prev: ActionResult, formData: FormData) => {
      return requestPasswordReset(formData);
    },
    initialState
  );

  if (state.success) {
    return (
      <div className="text-center space-y-4">
        <div className="text-green-400 text-lg">✓</div>
        <p className="text-slate-300">
          If this email is registered, you&apos;ll receive a reset link shortly.
        </p>
        <Link href="/login" className="text-violet-400 hover:text-violet-300 text-sm">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1">
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
          placeholder="you@example.com"
        />
      </div>

      {!state.success && state.error && (
        <p className="text-sm text-red-400">
          {state.error === "RATE_LIMITED"
            ? `Too many attempts. Try again in ${state.retryAfter}s.`
            : "Something went wrong. Please try again."}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full py-2 px-4 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
      >
        {pending ? "Sending..." : "Send reset link"}
      </button>

      <p className="text-center text-sm">
        <Link href="/login" className="text-slate-400 hover:text-violet-400">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
