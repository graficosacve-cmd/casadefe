import Image from "next/image";
import Link from "next/link";
import { LineaDorada, Saludo } from "@/components/ui";
import { AyudaInstalar } from "@/components/pwa";

// Página temporal: en la parte 5 se convierte en la pantalla "Entrar".
export default function Inicio() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 p-6 text-center">
      <Image src="/logo.png" alt="Casa de Fe" width={140} height={153} priority />
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-texto-suave">
        Casa de Fe · Equipo de multimedia
      </p>
      <LineaDorada className="w-40" />
      <Saludo className="text-5xl">Bienvenido</Saludo>
      <div className="w-full max-w-sm">
        <AyudaInstalar />
      </div>
      <Link href="/muestra" className="text-sm font-semibold text-vino underline underline-offset-4">
        Ver muestra del estilo visual
      </Link>
    </main>
  );
}
