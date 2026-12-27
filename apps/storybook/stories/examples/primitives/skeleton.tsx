import { Skeleton } from "@/components/thread-ui/skeleton";

export function SkeletonExample() {
  return (
    <div
      aria-label="Loading profile"
      className="flex items-center gap-3"
      role="status"
    >
      <div className="overflow-hidden rounded-full">
        <Skeleton aria-hidden className="size-10" />
      </div>
      <Skeleton aria-hidden className="h-4 w-40" />
    </div>
  );
}
