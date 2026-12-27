import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const skeletonVariants = cva("animate-pulse rounded-2xl bg-muted");

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(skeletonVariants(), className)}
      data-slot="skeleton"
      {...props}
    />
  );
}

export { Skeleton };
