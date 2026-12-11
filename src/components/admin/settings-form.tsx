"use client";

import type { SiteSettings } from "@prisma/client";
import type { ReactNode } from "react";

import { TextAreaField, TextField } from "@/components/admin/fields";
import { FormMessage } from "@/components/admin/form-message";
import { ui } from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { useFormAction } from "@/components/admin/use-form-action";
import { fieldError, type FormAction } from "@/lib/action-state";

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-white/10 py-8 first:border-t-0 first:pt-0 lg:grid-cols-[16rem_1fr]">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-zinc-500">{description}</p>
      </div>
      <div className="space-y-6">{children}</div>
    </section>
  );
}

export function SettingsForm({ action, settings }: { action: FormAction; settings: SiteSettings | null }) {
  const { state, pending, onSubmit } = useFormAction(action);
  const err = (name: string) => fieldError(state, name);
  const value = (key: keyof SiteSettings) => {
    const current = settings?.[key];
    return typeof current === "string" ? current : undefined;
  };

  return (
    <form onSubmit={onSubmit} noValidate className={`${ui.card} p-5 sm:p-8`}>
      <Section title="Artista" description="Nome e textos de apresentação. Os artistas com quem já dividiu palco ficam em Artistas, no menu.">
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField name="artistName" label="Nome artístico" defaultValue={value("artistName")} error={err("artistName")} required maxLength={80} />
          <TextField name="baseCity" label="Cidade base" defaultValue={value("baseCity")} error={err("baseCity")} required maxLength={120} />
        </div>
        <TextField name="tagline" label="Slogan" defaultValue={value("tagline")} error={err("tagline")} required maxLength={120} />
        <TextAreaField name="bioShort" label="Bio curta" rows={3} defaultValue={value("bioShort")} error={err("bioShort")} hint="Até 300 caracteres. Aparece no topo do site." required maxLength={300} />
        <TextAreaField name="bioFull" label="Bio completa" rows={7} defaultValue={value("bioFull")} error={err("bioFull")} required maxLength={3000} />
      </Section>

      <Section title="Contato" description="Para onde vão os pedidos de orçamento.">
        <TextField
          name="whatsappNumber"
          label="WhatsApp"
          inputMode="numeric"
          autoComplete="off"
          defaultValue={value("whatsappNumber")}
          error={err("whatsappNumber")}
          hint="DDI + DDD + número, só dígitos. Ex.: 5545998558106."
          required
        />
        <TextAreaField
          name="whatsappDefaultMessage"
          label="Mensagem padrão do WhatsApp"
          rows={3}
          defaultValue={value("whatsappDefaultMessage")}
          error={err("whatsappDefaultMessage")}
          required
          maxLength={500}
        />
        <TextField name="contactEmail" label="E-mail de contato" type="email" defaultValue={value("contactEmail")} error={err("contactEmail")} hint="Opcional." />
      </Section>

      <Section title="Redes e música" description="Links completos, começando com https://. Deixe vazio o que não usar.">
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField name="instagramUrl" label="Instagram" type="url" inputMode="url" placeholder="https://instagram.com/…" defaultValue={value("instagramUrl")} error={err("instagramUrl")} />
          <TextField name="youtubeUrl" label="YouTube" type="url" inputMode="url" placeholder="https://youtube.com/@…" defaultValue={value("youtubeUrl")} error={err("youtubeUrl")} />
          <TextField name="soundcloudUrl" label="SoundCloud" type="url" inputMode="url" placeholder="https://soundcloud.com/…" defaultValue={value("soundcloudUrl")} error={err("soundcloudUrl")} />
          <TextField name="spotifyUrl" label="Spotify" type="url" inputMode="url" placeholder="https://open.spotify.com/…" defaultValue={value("spotifyUrl")} error={err("spotifyUrl")} />
        </div>
      </Section>

      <Section title="Material para contratantes" description="Aparece junto das fotos oficiais, na Central do Contratante.">
        <TextField
          name="mediaKitUrl"
          label="Link do media kit completo"
          type="url"
          inputMode="url"
          placeholder="https://drive.google.com/…"
          defaultValue={value("mediaKitUrl")}
          error={err("mediaKitUrl")}
          hint="Opcional. Pasta no Drive, Dropbox ou similar com mais fotos e vídeos. O site já oferece o ZIP com as fotos da galeria."
        />
      </Section>

      <Section title="Google e compartilhamento" description="Título e descrição exibidos nos resultados de busca.">
        <TextField name="seoTitle" label="Título SEO" defaultValue={value("seoTitle")} error={err("seoTitle")} hint="Até 70 caracteres." maxLength={70} />
        <TextAreaField name="seoDescription" label="Descrição SEO" rows={3} defaultValue={value("seoDescription")} error={err("seoDescription")} hint="Até 170 caracteres." maxLength={170} />
      </Section>

      <div className="sticky bottom-0 -mx-5 -mb-5 flex flex-wrap items-center justify-end gap-4 rounded-b-xl border-t border-white/10 bg-[#121216]/95 px-5 py-4 backdrop-blur sm:-mx-8 sm:-mb-8 sm:px-8">
        <div className="mr-auto min-w-0">
          <FormMessage state={state} />
        </div>
        <SubmitButton pending={pending}>Salvar configurações</SubmitButton>
      </div>
    </form>
  );
}
