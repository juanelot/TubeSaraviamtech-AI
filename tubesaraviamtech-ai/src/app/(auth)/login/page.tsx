import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: "Iniciar sesión — TubeSaraviamtech AI",
};

export default function LoginPage() {
  return (
    <div className="w-full">
      <div className="mb-7 text-center">
        <h1 className="text-2xl font-bold text-white">Bienvenido de vuelta</h1>
        <p className="mt-1.5 text-sm text-slate-500">Ingresa a tu cuenta</p>
      </div>
      <LoginForm />
    </div>
  );
}
