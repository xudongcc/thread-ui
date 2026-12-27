"use client";

import { useTranslation } from "react-i18next";
import { Loader2Icon } from "lucide-react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const spinnerVariants = cva("size-4 animate-spin");

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  const { t } = useTranslation("thread-ui");
  return (
    <Loader2Icon
      aria-label={t("primitives.loading", "Loading")}
      className={cn(spinnerVariants(), className)}
      data-slot="spinner"
      role="status"
      {...props}
    />
  );
}

export { Spinner };
