"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState, useEffect, useId, useRef, type ReactNode } from "react";

import { ui } from "@/components/admin/styles";
import type { ActionState, FormAction } from "@/lib/action-state";

type ActionButtonProps = {
  action: FormAction;
  children: ReactNode;
  className?: string;
  /** Rótulo acessível quando o botão só tem ícone. */
  label?: string;
  disabled?: boolean;
  /** Com `confirm`, abre uma janela de confirmação antes de executar. */
  confirm?: { title: string; description: string; confirmLabel: string };
};

const initialState: ActionState = {};

/** Botão para ações rápidas (excluir, ativar/desativar) com erro exibido ao lado. */
export function ActionButton({
  action,
  children,
  className = ui.buttonSecondary,
  label,
  disabled,
  confirm,
}: ActionButtonProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (state.ok) dialogRef.current?.close();
  }, [state]);

  const error = state.message && !state.ok ? state.message : null;

  const spinner = <LoaderCircle aria-hidden className="size-4 animate-spin" />;

  return (
    <div className="flex flex-col items-end">
      {confirm ? (
        <>
          <button
            type="button"
            onClick={() => dialogRef.current?.showModal()}
            disabled={disabled}
            aria-label={label}
            className={className}
          >
            {children}
          </button>
          <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-white/10 bg-[#121216] p-0 text-zinc-100 backdrop:bg-black/70"
          >
            <form action={formAction} className="p-6">
              <h2 id={titleId} className="text-lg font-semibold">
                {confirm.title}
              </h2>
              <p className="mt-2 text-sm text-zinc-400">{confirm.description}</p>
              {error ? (
                <p role="alert" className="mt-4 text-sm text-red-300">
                  {error}
                </p>
              ) : null}
              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={() => dialogRef.current?.close()}
                  className={ui.buttonSecondary}
                  autoFocus
                >
                  Cancelar
                </button>
                <button type="submit" disabled={pending} className={ui.buttonDanger}>
                  {pending ? spinner : null}
                  {confirm.confirmLabel}
                </button>
              </div>
            </form>
          </dialog>
        </>
      ) : (
        <form action={formAction}>
          <button type="submit" disabled={pending || disabled} aria-label={label} className={className}>
            {pending ? spinner : children}
          </button>
        </form>
      )}
      {error && !confirm ? (
        <p role="alert" className="mt-1 max-w-56 text-right text-xs text-red-300">
          {error}
        </p>
      ) : null}
    </div>
  );
}
