"use client";

import { KeyRound, UserPlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { SelectField, TextField } from "@/components/admin/fields";
import { FormMessage } from "@/components/admin/form-message";
import { ui } from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { useFormAction } from "@/components/admin/use-form-action";
import { fieldError, type FormAction } from "@/lib/action-state";
import { roleLabels, toOptions } from "@/lib/labels";

const passwordHint = "Ao menos 10 caracteres.";

export function CreateUserForm({ action }: { action: FormAction }) {
  const formRef = useRef<HTMLFormElement>(null);
  const { state, pending, onSubmit } = useFormAction(action);
  const err = (name: string) => fieldError(state, name);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className={`${ui.card} space-y-5 p-5 sm:p-6`}>
      <div>
        <h2 className="font-semibold">Novo usuário</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Editor cuida de agenda, modalidades, mídia e documentos. Administrador também altera configurações e usuários.
        </p>
      </div>
      <FormMessage state={state} />
      <TextField name="name" id="new-name" label="Nome" autoComplete="off" error={err("name")} required maxLength={80} />
      <TextField name="email" id="new-email" label="E-mail" type="email" autoComplete="off" error={err("email")} required />
      <SelectField name="role" id="new-role" label="Tipo de acesso" defaultValue="EDITOR" error={err("role")} options={toOptions(roleLabels)} />
      <TextField name="password" id="new-password" label="Senha" type="password" autoComplete="new-password" error={err("password")} hint={passwordHint} required />
      <TextField
        name="passwordConfirmation"
        id="new-password-confirmation"
        label="Repita a senha"
        type="password"
        autoComplete="new-password"
        error={err("passwordConfirmation")}
        required
      />
      <div className="flex justify-end">
        <SubmitButton pending={pending} pendingLabel="Criando…">
          <UserPlus aria-hidden className="size-4" />
          Criar usuário
        </SubmitButton>
      </div>
    </form>
  );
}

export function ResetPasswordForm({ action, userId, userName }: { action: FormAction; userId: string; userName: string }) {
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const { state, pending, onSubmit } = useFormAction(action);
  const err = (name: string) => fieldError(state, name);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={ui.buttonGhost} aria-label={`Redefinir senha de ${userName}`}>
        <KeyRound aria-hidden className="size-4" />
        Senha
      </button>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-4 w-full space-y-4 rounded-lg bg-[#09090B] p-4 ring-1 ring-white/10">
      <p className="text-sm font-medium">Nova senha para {userName}</p>
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          name="password"
          id={`password-${userId}`}
          label="Nova senha"
          type="password"
          autoComplete="new-password"
          error={err("password")}
          hint={passwordHint}
          required
        />
        <TextField
          name="passwordConfirmation"
          id={`password-confirmation-${userId}`}
          label="Repita a senha"
          type="password"
          autoComplete="new-password"
          error={err("passwordConfirmation")}
          required
        />
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={() => setOpen(false)} className={ui.buttonSecondary}>
          Fechar
        </button>
        <SubmitButton pending={pending}>Redefinir senha</SubmitButton>
      </div>
    </form>
  );
}
