import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";

import { ui } from "@/components/admin/styles";

export function SubmitButton({
  pending,
  children,
  pendingLabel = "Salvando…",
  className = ui.buttonPrimary,
}: {
  pending: boolean;
  children: ReactNode;
  pendingLabel?: string;
  className?: string;
}) {
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? (
        <>
          <LoaderCircle aria-hidden className="size-4 animate-spin" />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}
