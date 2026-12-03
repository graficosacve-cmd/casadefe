import Image from "next/image";

// Página temporal de la parte 1: solo comprueba que la app funciona.
export default function Inicio() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
      <Image src="/logo.png" alt="Casa de Fe" width={160} height={175} priority />
      <h1 className="text-2xl">Casa de Fe</h1>
      <p>Equipo de multimedia</p>
    </main>
  );
}
