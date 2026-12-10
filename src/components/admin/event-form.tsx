"use client";

import type { Event } from "@prisma/client";
import Link from "next/link";

import { CheckboxField, SelectField, TextField } from "@/components/admin/fields";
import { FormMessage } from "@/components/admin/form-message";
import { ui } from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { useFormAction } from "@/components/admin/use-form-action";
import { fieldError, type FormAction } from "@/lib/action-state";
import { toISODate } from "@/lib/dates";
import {
  BRAZIL_STATES,
  eventCategoryLabels,
  eventStatusLabels,
  eventVisibilityLabels,
  toOptions,
} from "@/lib/labels";

export function EventForm({ action, event }: { action: FormAction; event?: Event }) {
  const { state, pending, onSubmit } = useFormAction(action);
  const err = (name: string) => fieldError(state, name);

  return (
    <form onSubmit={onSubmit} noValidate className={`${ui.card} space-y-6 p-5 sm:p-8`}>
      <FormMessage state={state} />

      <TextField name="title" label="Nome do evento" defaultValue={event?.title} error={err("title")} required maxLength={120} />

      <div className="grid gap-6 sm:grid-cols-2">
        <TextField
          name="eventDate"
          label="Data"
          type="date"
          defaultValue={event ? toISODate(event.eventDate) : undefined}
          error={err("eventDate")}
          required
        />
        <TextField
          name="startTime"
          label="Horário de início"
          type="time"
          defaultValue={event?.startTime ?? undefined}
          error={err("startTime")}
          hint="Opcional."
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-[1fr_8rem]">
        <TextField name="city" label="Cidade" defaultValue={event?.city} error={err("city")} required maxLength={80} />
        <SelectField
          name="state"
          label="Estado"
          defaultValue={event?.state ?? "PR"}
          error={err("state")}
          options={BRAZIL_STATES.map((uf) => ({ value: uf, label: uf }))}
        />
      </div>

      <TextField
        name="venue"
        label="Local ou casa"
        defaultValue={event?.venue ?? undefined}
        error={err("venue")}
        hint="Opcional."
        maxLength={120}
      />

      <div className="grid gap-6 sm:grid-cols-3">
        <SelectField
          name="category"
          label="Categoria"
          defaultValue={event?.category ?? "UNIVERSITARIO"}
          error={err("category")}
          options={toOptions(eventCategoryLabels)}
        />
        <SelectField
          name="visibility"
          label="Visibilidade"
          defaultValue={event?.visibility ?? "PUBLIC"}
          error={err("visibility")}
          options={toOptions(eventVisibilityLabels)}
          hint="Data bloqueada aparece no site só como data ocupada, sem detalhes."
        />
        <SelectField
          name="status"
          label="Status"
          defaultValue={event?.status ?? "CONFIRMED"}
          error={err("status")}
          options={toOptions(eventStatusLabels)}
        />
      </div>

      <TextField
        name="ticketUrl"
        label="Link de ingressos"
        type="url"
        inputMode="url"
        placeholder="https://"
        defaultValue={event?.ticketUrl ?? undefined}
        error={err("ticketUrl")}
        hint="Opcional."
      />

      <CheckboxField
        name="featured"
        label="Destacar no site"
        defaultChecked={event?.featured}
        hint="Eventos em destaque aparecem primeiro na agenda pública."
      />

      <div className="flex flex-wrap justify-end gap-3 border-t border-white/10 pt-6">
        <Link href="/admin/agenda" className={ui.buttonSecondary}>
          Cancelar
        </Link>
        <SubmitButton pending={pending}>{event ? "Salvar alterações" : "Criar evento"}</SubmitButton>
      </div>
    </form>
  );
}
