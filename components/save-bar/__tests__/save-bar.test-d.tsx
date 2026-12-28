import { useForm } from "@tanstack/react-form";
import { SaveBar, useSaveBar } from "../index";

export function Settings() {
  const form = useForm({ defaultValues: { name: "Alex" } });
  const state = useSaveBar(form);
  return (
    <>
      <SaveBar form={form} />
      <SaveBar dirty={false} form={form} saveLabel="Update" />
      <SaveBar {...state} />
      <SaveBar form="settings" pending={false} onDiscard={() => form.reset()} />
      {/* @ts-expect-error Controlled mode requires explicit pending and discard handling. */}
      <SaveBar form="settings" />
      {/* @ts-expect-error TanStack Form owns the pending state. */}
      <SaveBar form={form} pending={false} />
      {/* @ts-expect-error Custom discard handling belongs to controlled mode. */}
      <SaveBar form={form} onDiscard={() => form.reset()} />
    </>
  );
}
