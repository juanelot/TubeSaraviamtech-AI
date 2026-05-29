import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getActivityHistory } from "@/features/auth/actions/profile";
import { ProfileForm } from "@/features/auth/components/ProfileForm";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const activityLog = await getActivityHistory(session.user.id);

  return (
    <main className="min-h-screen bg-slate-950 p-8 max-w-xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-8">Your Profile</h1>
      <ProfileForm
        currentName={session.user.name ?? null}
        currentImage={session.user.image ?? null}
        activityLog={activityLog}
      />
    </main>
  );
}
