"use client";

import type { ServicePackage } from "@prisma/client";
import Link from "next/link";

import { TextAreaField, TextField } from "@/components/admin/fields";
import { FormMessage } from "@/components/admin/form-message";
import { ui } from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { TagInput } from "@/components/admin/tag-input";
import { useFormAction } from "@/components/admin/use-form-action";
import { fieldError, type FormAction } from "@/lib/action-state";

export function ServicePackageForm({
  action,
  servicePackage,
  nextOrder,
}: {
  action: FormAction;
  servicePackage?: ServicePackage;
  nextOrder?: number;
}) {
  const { state, pending, onSubmit } = useFormAction(action);
  const err = (name: string) => fieldError(state, name);

  return (
    <form onSubmit={onSubmit} noValidate className={`${ui.card} space-y-6 p-5 sm:p-8`}>
      <FormMessage state={state} />

      <div className="grid gap-6 sm:grid-cols-[1fr_8rem]">
        <TextField
          name="title"
          label="Título"
          defaultValue={servicePackage?.title}
          error={err("title")}
          hint={
            servicePackage
              ? `Endereço: /${servicePackage.slug} (definido na criação, não muda).`
              : "O endereço da página é criado a partir do título."
          }
          required
          maxLength={100}
        />
        <TextField
          name="displayOrder"
          label="Ordem"
          type="number"
          inputMode="numeric"
          min={0}
          max={999}
          defaultValue={servicePackage?.displayOrder ?? nextOrder ?? 1}
          error={err("displayOrder")}
          hint="Menor aparece antes."
        />
      </div>

      <TextField name="subtitle" label="Subtítulo" defaultValue={servicePackage?.subtitle} error={err("subtitle")} required maxLength={160} />

      <TextAreaField
        name="description"
        label="Descrição"
        rows={4}
        defaultValue={servicePackage?.description}
        error={err("description")}
        required
        maxLength={2000}
      />

      <TagInput
        name="musicalStyles"
        label="Estilos musicais"
        defaultValue={servicePackage?.musicalStyles}
        placeholder="Ex.: Funk, Open Format"
        error={err("musicalStyles")}
        hint="Digite e aperte Enter ou vírgula para adicionar."
      />

      <div className="grid gap-6 sm:grid-cols-2">
        <TextAreaField
          name="durationInfo"
          label="Duração"
          rows={3}
          defaultValue={servicePackage?.durationInfo}
          error={err("durationInfo")}
          required
          maxLength={200}
        />
        <TextAreaField
          name="equipmentInfo"
          label="Equipamento"
          rows={3}
          defaultValue={servicePackage?.equipmentInfo}
          error={err("equipmentInfo")}
          required
          maxLength={500}
        />
      </div>

      <TextAreaField
        name="customWhatsappMessage"
        label="Mensagem do WhatsApp"
        rows={3}
        defaultValue={servicePackage?.customWhatsappMessage}
        error={err("customWhatsappMessage")}
        hint="Texto que já vem escrito quando o cliente clica para pedir orçamento desta modalidade."
        required
        maxLength={500}
      />

      <div className="flex flex-wrap justify-end gap-3 border-t border-white/10 pt-6">
        <Link href="/admin/modalidades" className={ui.buttonSecondary}>
          Cancelar
        </Link>
        <SubmitButton pending={pending}>{servicePackage ? "Salvar alterações" : "Criar modalidade"}</SubmitButton>
      </div>
    </form>
  );
}
