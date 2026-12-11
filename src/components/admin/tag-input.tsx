"use client";

import { X } from "lucide-react";
import { useState, type KeyboardEvent } from "react";

import { ui } from "@/components/admin/styles";

type TagInputProps = {
  name: string;
  label: string;
  defaultValue?: string[];
  placeholder?: string;
  error?: string;
  hint?: string;
};

/** Lista editável: Enter ou vírgula adiciona, Backspace no campo vazio remove o último. */
export function TagInput({ name, label, defaultValue = [], placeholder, error, hint }: TagInputProps) {
  const [tags, setTags] = useState(defaultValue);
  const [draft, setDraft] = useState("");
  const id = `${name}-input`;

  function addFrom(text: string) {
    const parts = text
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setTags((current) => {
      const next = [...current];
      for (const part of parts) {
        const exists = next.some((tag) => tag.toLocaleLowerCase("pt-BR") === part.toLocaleLowerCase("pt-BR"));
        if (!exists) next.push(part);
      }
      return next;
    });
    setDraft("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addFrom(draft);
    } else if (event.key === "Backspace" && draft === "" && tags.length > 0) {
      setTags((current) => current.slice(0, -1));
    }
  }

  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div>
      <label htmlFor={id} className={ui.label}>
        {label}
      </label>
      <div
        className={`flex min-h-11 flex-wrap items-center gap-2 rounded-lg border bg-[#09090B] px-2 py-1.5 transition-colors focus-within:border-[#EF4444] focus-within:ring-2 focus-within:ring-[#EF4444]/30 ${error ? "border-red-400" : "border-white/10"}`}
      >
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-md bg-white/10 py-1 pr-1 pl-2.5 text-sm text-zinc-100"
          >
            {tag}
            <button
              type="button"
              onClick={() => setTags((current) => current.filter((item) => item !== tag))}
              aria-label={`Remover ${tag}`}
              className="cursor-pointer rounded p-0.5 text-zinc-400 hover:bg-white/10 hover:text-zinc-100"
            >
              <X aria-hidden className="size-3.5" />
            </button>
            <input type="hidden" name={name} value={tag} />
          </span>
        ))}
        <input
          id={id}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => addFrom(draft)}
          placeholder={tags.length === 0 ? placeholder : "Adicionar…"}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="h-8 min-w-32 flex-1 bg-transparent px-1.5 text-base text-zinc-100 outline-none placeholder:text-zinc-600 sm:text-sm"
        />
        {/* Texto digitado e ainda não confirmado também é enviado. */}
        {draft.trim() ? <input type="hidden" name={name} value={draft.trim()} /> : null}
      </div>
      {error ? (
        <p id={`${id}-error`} className={ui.error}>
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className={ui.hint}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
