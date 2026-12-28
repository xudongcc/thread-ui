import { useState } from "react";
import { useForm, useSelector } from "@tanstack/react-form";
import { Card, CardContent } from "@/components/thread-ui/card";
import { Input } from "@/components/thread-ui/input";
import { Layout, LayoutContent } from "@/components/thread-ui/layout";
import { Page } from "@/components/thread-ui/page";
import { SaveBar } from "@/components/thread-ui/save-bar";

export function SaveBarFormExample() {
  const [saved, setSaved] = useState({ name: "Oak Studio" });
  const form = useForm({
    defaultValues: saved,
    onSubmit: async ({ value, formApi }) => {
      // Simulate a write, then make the saved value the new baseline.
      await new Promise((resolve) => setTimeout(resolve, 600));
      setSaved(value);
      formApi.reset(value);
    },
  });

  const pending = useSelector(form.store, (state) => state.isSubmitting);

  return (
    <Layout>
      <LayoutContent>
        <Page title="Profile">
          <form
            id={form.formId}
            onSubmit={(event) => {
              event.preventDefault();
              if (!pending) void form.handleSubmit();
            }}
          >
            <Card>
              <CardContent>
                <form.Field name="name">
                  {(field) => (
                    <Input
                      required
                      disabled={pending}
                      label="Name"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                  )}
                </form.Field>
              </CardContent>
            </Card>
          </form>
          <SaveBar form={form} />
        </Page>
      </LayoutContent>
    </Layout>
  );
}
