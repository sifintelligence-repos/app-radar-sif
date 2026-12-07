import { createFileRoute } from "@tanstack/react-router";
import { GROK_PROVIDERS, authEnabled, signIn } from "@/lib/auth/client";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  return (
    <main className="grid min-h-screen place-items-center bg-bg px-6 text-fg">
      <div className="w-full max-w-sm">
        <p className="text-xs font-medium tracking-widest text-sky uppercase">SIF Radar</p>
        <h1 className="mt-3 font-serif text-5xl">Entrá a la sala</h1>
        <p className="mt-3 text-sm text-muted">La mesa y el cliente ven la misma cuenta. El ingreso es con Google o con X.</p>
        <div className="mt-6 flex flex-col gap-2">
          {authEnabled ? (
            GROK_PROVIDERS.map((provider) => (
              <button
                key={provider.providerId}
                type="button"
                onClick={() => signIn(provider.providerId, { callbackURL: "/" })}
                className="min-h-11 border border-line px-4 text-sm text-fg"
              >
                Continuar con {provider.label}
              </button>
            ))
          ) : (
            <p className="text-sm text-muted">El ingreso está apagado.</p>
          )}
        </div>
      </div>
    </main>
  );
}
