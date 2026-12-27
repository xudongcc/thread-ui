import { Switch } from "@/components/thread-ui/switch";

export function SwitchExample() {
  return (
    <label className="flex items-center gap-2">
      <Switch
        className={({ checked }) =>
          checked ? "ring-primary/30 ring-2" : undefined
        }
      />{" "}
      Email updates
    </label>
  );
}
