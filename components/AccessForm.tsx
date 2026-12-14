"use client";

import { useActionState, useEffect } from "react";
import { login, type LoginState } from "@/app/(admin)/admin/actions";

const INITIAL: LoginState = { error: null };

export default function AccessForm() {
  const [state, action, pending] = useActionState(login, INITIAL);

  // Recarga completa: la misma dirección ya muestra la página real.
  useEffect(() => {
    if (state.ok) window.location.reload();
  }, [state.ok]);

  const busy = pending || state.ok;

  return (
    <form action={action} className="mt-10 w-full max-w-xs">
      <label htmlFor="password" className="block text-sm text-dlc-marfil/70">
        Contraseña de acceso
      </label>
      <input
        id="password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        className="mt-3 w-full border border-dlc-marfil/30 bg-transparent px-4 py-3 text-center text-dlc-marfil outline-none focus:border-dlc-oro"
      />
      {state.error && (
        <p role="alert" className="mt-3 text-sm text-red-300">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="mt-4 w-full bg-dlc-oro py-3 text-xs font-medium uppercase tracking-[0.3em] text-dlc-negro transition-colors hover:bg-dlc-marfil disabled:opacity-60"
      >
        {busy ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
