"use client";

import { useState, type FormEvent } from "react";

import { site } from "@/components/site/styles";
import { WhatsappIcon } from "@/components/site/whatsapp-icon";
import { eventCategoryLabels, toOptions } from "@/lib/labels";
import { quoteMessage, whatsappUrl } from "@/lib/whatsapp";

const field =
  "h-12 w-full rounded-xl border border-white/10 bg-ink px-4 text-base text-fg outline-none transition-colors placeholder:text-zinc-600 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30 aria-invalid:border-red-400";

type Errors = Partial<Record<"eventType" | "date" | "city", string>>;

/** "2027-03-14" → "14/03/2027 (domingo)" */
function describeDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d, 12));
  const weekday = new Intl.DateTimeFormat("pt-BR", { weekday: "long", timeZone: "UTC" }).format(date);
  return `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y} (${weekday})`;
}

function todayISO() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

/** Orçamento rápido: nada é gravado, a mensagem vai pronta para o WhatsApp. */
export function QuoteForm({ whatsappNumber, intro }: { whatsappNumber: string; intro: string }) {
  const [errors, setErrors] = useState<Errors>({});

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const eventType = String(form.get("eventType") ?? "");
    const date = String(form.get("date") ?? "");
    const city = String(form.get("city") ?? "").trim();

    const next: Errors = {};
    if (!eventType) next.eventType = "Escolha o tipo de evento.";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) next.date = "Escolha a data pretendida.";
    else if (date < todayISO()) next.date = "Escolha uma data de hoje em diante.";
    if (city.length < 2) next.city = "Informe a cidade do evento.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const label = eventCategoryLabels[eventType as keyof typeof eventCategoryLabels] ?? eventType;
    const url = whatsappUrl(whatsappNumber, quoteMessage({ intro, eventType: label, date: describeDate(date), city }));

    // Link temporário: abre em nova aba sem cair no bloqueador de pop-ups.
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.click();
  }

  const error = (name: keyof Errors) =>
    errors[name] ? (
      <p id={`quote-${name}-error`} className="mt-1.5 text-sm text-red-300">
        {errors[name]}
      </p>
    ) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor="quote-eventType" className="mb-2 block text-sm font-medium text-zinc-300">
          Tipo de evento
        </label>
        <select
          id="quote-eventType"
          name="eventType"
          defaultValue=""
          aria-invalid={errors.eventType ? true : undefined}
          aria-describedby={errors.eventType ? "quote-eventType-error" : undefined}
          className={`${field} cursor-pointer`}
        >
          <option value="" disabled>
            Selecione
          </option>
          {toOptions(eventCategoryLabels).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error("eventType")}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="quote-date" className="mb-2 block text-sm font-medium text-zinc-300">
            Data pretendida
          </label>
          <input
            id="quote-date"
            name="date"
            type="date"
            aria-invalid={errors.date ? true : undefined}
            aria-describedby={errors.date ? "quote-date-error" : undefined}
            className={field}
          />
          {error("date")}
        </div>
        <div>
          <label htmlFor="quote-city" className="mb-2 block text-sm font-medium text-zinc-300">
            Cidade
          </label>
          <input
            id="quote-city"
            name="city"
            autoComplete="address-level2"
            placeholder="Ex.: Cascavel/PR"
            maxLength={80}
            aria-invalid={errors.city ? true : undefined}
            aria-describedby={errors.city ? "quote-city-error" : undefined}
            className={field}
          />
          {error("city")}
        </div>
      </div>

      <button type="submit" className={`${site.buttonPrimary} w-full`}>
        <WhatsappIcon />
        Enviar Pedido no WhatsApp
      </button>
      <p className="text-center text-xs text-muted">Abre o WhatsApp com a mensagem pronta. Nada é salvo no site.</p>
    </form>
  );
}
