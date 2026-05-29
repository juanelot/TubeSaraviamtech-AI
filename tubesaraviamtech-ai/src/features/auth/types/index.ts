export type Plan = "FREE" | "PRO" | "ENTERPRISE";
export type ActionType = "CHANNEL_ANALYSIS" | "SCRIPT_GENERATED" | "VIRAL_REMIX";

export type AuthUser = {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  plan: Plan;
};

export type SessionUser = AuthUser;

export type ActionResult<T = void> =
  | { success: true; data?: T; redirectTo?: string }
  | { success: false; error: string; fields?: Record<string, string>; retryAfter?: number };
