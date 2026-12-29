import { tv } from "tailwind-variants";
import type * as React from "react";

export const textareaSurfaceVariants = tv({
  base: "rounded-2xl border border-transparent bg-input/50 px-2.5 py-2 transition-[color,box-shadow] duration-200 outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
});

const textareaVariants = tv({
  extend: textareaSurfaceVariants,
  base: "flex field-sizing-content min-h-16 w-full resize-none text-base md:text-sm",
});

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={textareaVariants({ className })}
      data-slot="textarea"
      {...props}
    />
  );
}

export { Textarea };
