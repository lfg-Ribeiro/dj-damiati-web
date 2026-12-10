/** Resposta padrão das Server Actions do painel. */
export type ActionState = {
  ok?: boolean;
  message?: string;
  fieldErrors?: Partial<Record<string, string[]>>;
};

export type FormAction = (previous: ActionState, formData: FormData) => Promise<ActionState>;

export function fieldError(state: ActionState, name: string): string | undefined {
  return state.fieldErrors?.[name]?.[0];
}
