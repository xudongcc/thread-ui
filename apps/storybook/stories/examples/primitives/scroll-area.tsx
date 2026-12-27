import { ScrollArea } from "@/components/thread-ui/scroll-area";

export function ScrollAreaExample() {
  return (
    <div className="w-56 overflow-hidden rounded-xl border">
      <ScrollArea className="h-[126px]">
        <ol className="p-3">
          {Array.from({ length: 20 }, (_, i) => (
            <li key={i}>Revision {i + 1}</li>
          ))}
        </ol>
      </ScrollArea>
    </div>
  );
}
