import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

export const metadata: Metadata = {
  title: "Crear cuenta — TubeSaraviamtech AI",
};

export default function RegisterPage() {
  return (
    <div className="w-full">
      <div className="mb-7 text-center">
        <h1 className="text-2xl font-bold text-white">Crea tu cuenta</h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Empieza a analizar YouTube con IA
        </p>
      </div>
      <RegisterForm />
    </div>
  );
}
