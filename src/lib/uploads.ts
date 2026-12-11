/** Regras de upload, usadas no navegador (aviso rápido) e no servidor (validação que vale). */

export type UploadKind = "photo" | "pressKit" | "techRider" | "artistLogo";

type UploadKindConfig = {
  folder: string;
  /** Prefixo do nome do arquivo dentro da pasta. */
  prefix: string;
  maxBytes: number;
  /** MIME aceito → extensão gravada. */
  mimeTypes: Record<string, string>;
  /** Valor para o atributo accept do <input type="file">. */
  accept: string;
  typeError: string;
};

const MB = 1024 * 1024;

const pdf: Omit<UploadKindConfig, "prefix"> = {
  folder: "docs",
  maxBytes: 25 * MB,
  mimeTypes: { "application/pdf": "pdf" },
  accept: "application/pdf,.pdf",
  typeError: "Envie um arquivo PDF.",
};

export const UPLOAD_KINDS: Record<UploadKind, UploadKindConfig> = {
  photo: {
    folder: "gallery",
    prefix: "foto",
    maxBytes: 10 * MB,
    mimeTypes: { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" },
    accept: "image/jpeg,image/png,image/webp",
    typeError: "Envie uma foto em JPG, PNG ou WebP.",
  },
  artistLogo: {
    folder: "artists",
    prefix: "logo",
    maxBytes: 5 * MB,
    mimeTypes: { "image/png": "png", "image/webp": "webp", "image/jpeg": "jpg" },
    accept: "image/png,image/webp,image/jpeg",
    typeError: "Envie o logotipo em PNG (de preferência transparente), WebP ou JPG.",
  },
  pressKit: { ...pdf, prefix: "press-kit" },
  techRider: { ...pdf, prefix: "rider" },
};

export const UPLOAD_KIND_NAMES = Object.keys(UPLOAD_KINDS) as [UploadKind, ...UploadKind[]];

export function formatBytes(bytes: number): string {
  if (bytes >= MB) return `${Math.round((bytes / MB) * 10) / 10} MB`.replace(".", ",");
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** Problema com o arquivo segundo o tipo e o tamanho que ele declara, ou null se estiver ok. */
export function checkUpload(kind: UploadKind, contentType: string, size: number): string | null {
  const config = UPLOAD_KINDS[kind];
  if (!Object.hasOwn(config.mimeTypes, contentType)) return config.typeError;
  if (size <= 0) return "O arquivo está vazio.";
  if (size > config.maxBytes) return `O arquivo tem ${formatBytes(size)}; o máximo é ${formatBytes(config.maxBytes)}.`;
  return null;
}
