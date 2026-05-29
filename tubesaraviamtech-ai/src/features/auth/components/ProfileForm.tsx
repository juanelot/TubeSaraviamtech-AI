"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { updateProfile } from "@/features/auth/actions/profile";
import type { ActionResult } from "@/features/auth/types";

const initialState: ActionResult<{ name: string | null; image: string | null }> = {
  success: false,
  error: "",
};

interface ActivityEntry {
  id: string;
  actionType: string;
  createdAt: Date;
  referenceId: string | null;
}

interface ProfileFormProps {
  currentName: string | null;
  currentImage: string | null;
  activityLog: ActivityEntry[];
}

export function ProfileForm({ currentName, currentImage, activityLog }: ProfileFormProps) {
  const [preview, setPreview] = useState<string | null>(currentImage);
  const [state, formAction, pending] = useActionState(
    async (
      _prev: ActionResult<{ name: string | null; image: string | null }>,
      formData: FormData
    ) => {
      return updateProfile(formData);
    },
    initialState
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
    }
  };

  const actionTypeLabel: Record<string, string> = {
    CHANNEL_ANALYSIS: "Channel Analysis",
    SCRIPT_GENERATED: "Script Generated",
    VIRAL_REMIX: "Viral Remix",
  };

  return (
    <div className="space-y-8">
      <form action={formAction} className="space-y-4 bg-slate-900 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white">Profile</h2>

        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 rounded-full overflow-hidden bg-slate-700">
            {preview ? (
              <Image src={preview} alt="Avatar" fill className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-xl">
                ?
              </div>
            )}
          </div>
          <label className="cursor-pointer text-sm text-violet-400 hover:text-violet-300">
            Change avatar
            <input
              name="avatar"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
        </div>

        <div>
          <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1">
            Display name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            defaultValue={currentName ?? ""}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>

        {state.success && (
          <p className="text-sm text-green-400">Profile updated successfully.</p>
        )}
        {!state.success && state.error && state.error !== "" && (
          <p className="text-sm text-red-400">
            {state.error === "FILE_TOO_LARGE"
              ? "Image must be under 2MB."
              : state.error === "FILE_TYPE_INVALID"
              ? "Only JPEG, PNG, and WebP images are allowed."
              : "Something went wrong."}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="py-2 px-6 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
        >
          {pending ? "Saving..." : "Save changes"}
        </button>
      </form>

      <div className="bg-slate-900 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Activity history</h2>
        {activityLog.length === 0 ? (
          <p className="text-slate-400 text-sm">No activity yet.</p>
        ) : (
          <ul className="space-y-2">
            {activityLog.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between text-sm">
                <span className="text-slate-300">
                  {actionTypeLabel[entry.actionType] ?? entry.actionType}
                </span>
                <span className="text-slate-500">
                  {new Date(entry.createdAt).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
