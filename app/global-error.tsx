'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="es-ES" className="dark">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#090d16] px-4 text-center text-slate-100">
        <h1 className="text-2xl font-bold">Ha ocurrido un error inesperado</h1>
        <p className="mt-2 text-sm text-slate-400">
          Puedes recargar la herramienta para continuar midiendo el tiempo.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 min-h-[44px] rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950"
        >
          Reintentar
        </button>
      </body>
    </html>
  );
}
