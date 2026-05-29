import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ScriptDetailClient } from "./ScriptDetailClient";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ScriptDetailPage({ params }: Props) {
  const { id } = await params;

  const script = await prisma.script.findUnique({ where: { id } });
  if (!script) notFound();

  return (
    <div className="relative min-h-screen bg-[#0F172A] overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-[-10%] right-[10%] w-[500px] h-[500px] rounded-full bg-violet-600/15 blur-[120px]" />
        <div className="absolute bottom-[-5%] left-[5%] w-[400px] h-[400px] rounded-full bg-indigo-600/10 blur-[100px]" />
      </div>

      <div
        className="pointer-events-none absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative z-10">
        <header className="border-b border-white/5 bg-white/[0.02] backdrop-blur-xl">
          <div className="mx-auto max-w-4xl px-6 py-4 flex items-center justify-between">
            <Link href="/dashboard" className="text-base font-bold text-white hover:opacity-80 transition-opacity">
              Tube<span className="text-violet-400">Saraviamtech</span>{" "}
              <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">AI</span>
            </Link>
            <Link href="/dashboard/scripts" className="text-sm text-slate-500 hover:text-slate-300 transition-colors">
              ← Generador de Guiones
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-4xl px-6 py-12">
          <ScriptDetailClient
            script={{
              id: script.id,
              topic: script.topic,
              duration: script.duration as "SHORT" | "MEDIUM" | "LONG",
              content: script.content,
              wordCount: script.wordCount,
              sourceUrl: script.sourceUrl,
              sourceVideoTitle: script.sourceVideoTitle,
              sourceVideoThumb: script.sourceVideoThumb,
              createdAt: script.createdAt.toISOString(),
            }}
          />
        </main>
      </div>
    </div>
  );
}
