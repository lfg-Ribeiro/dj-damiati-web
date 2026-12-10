"use client";

import { startTransition, useActionState, type FormEvent } from "react";

import type { ActionState, FormAction } from "@/lib/action-state";

/**
 * Envia o formulário para a Server Action sem limpar os campos quando há erro de validação
 * (o envio padrão do React reseta o formulário a cada resposta).
 */
export function useFormAction(action: FormAction, initialState: ActionState = {}) {
  const [state, dispatch, pending] = useActionState(action, initialState);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => dispatch(formData));
  }

  return { state, pending, onSubmit };
}
