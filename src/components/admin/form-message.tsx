import { CircleAlert, CircleCheck } from "lucide-react";

import type { ActionState } from "@/lib/action-state";

/** Mensagem geral do formulário: verde quando deu certo, vermelha quando não. */
export function FormMessage({ state }: { state: ActionState }) {
  if (!state.message) return null;

  if (state.ok) {
    return (
      <p
        role="status"
        className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
      >
        <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0" />
        {state.message}
      </p>
    );
  }

  return (
    <p
      role="alert"
      className="flex items-start gap-2.5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
    >
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      {state.message}
    </p>
  );
}
