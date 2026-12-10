/** Converte FormData em objeto para o Zod. Campos listados em `arrays` viram listas. */
export function formValues(formData: FormData, arrays: readonly string[] = []): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  for (const key of new Set(formData.keys())) {
    if (key.startsWith("$ACTION")) continue;
    values[key] = arrays.includes(key)
      ? formData.getAll(key).filter((value) => typeof value === "string")
      : formData.get(key);
  }
  for (const key of arrays) values[key] ??= [];
  return values;
}
