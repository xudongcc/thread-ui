import { twMerge } from "tailwind-variants";

export type DataAttributes = {
  [key: `data-${string}`]: string | undefined;
};

/** Defer state-dependent classes until Base UI supplies the current state. */
export function mergeClassName<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined,
  override?: string,
) {
  return typeof className === "function"
    ? (state: State) => twMerge(base, className(state), override)
    : twMerge(base, className, override);
}

/** Explicit null skips a default variant at runtime, including on existing consumers. */
export function allowNullVariants<Props extends object>(
  recipe: (props?: Props) => string,
) {
  type NullableProps = {
    [Key in keyof Props]: Key extends "class" | "className"
      ? Props[Key]
      : Props[Key] | null;
  };
  return recipe as (props?: NullableProps) => string;
}
