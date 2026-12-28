import { useId, useState } from "react";
import type { ControlledSaveBarProps } from "@/components/thread-ui/save-bar";
import { Card, CardContent } from "@/components/thread-ui/card";
import { Input } from "@/components/thread-ui/input";
import { Layout, LayoutContent } from "@/components/thread-ui/layout";
import { Page } from "@/components/thread-ui/page";
import { SaveBar } from "@/components/thread-ui/save-bar";

type ExampleProps = Omit<ControlledSaveBarProps, "form" | "onDiscard">;

export function SaveBarExample(props: ExampleProps) {
  const form = useId();
  const [saved, setSaved] = useState("Oak Studio");
  const [draft, setDraft] = useState("Oak Studio West");

  return (
    <Layout>
      <LayoutContent>
        <Page title="Profile">
          <form
            id={form}
            onSubmit={(event) => {
              event.preventDefault();
              if (!props.pending) setSaved(draft);
            }}
          >
            <Card>
              <CardContent>
                <Input
                  required
                  disabled={props.pending}
                  label="Name"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                />
              </CardContent>
            </Card>
          </form>
          {draft !== saved && (
            <SaveBar {...props} form={form} onDiscard={() => setDraft(saved)} />
          )}
        </Page>
      </LayoutContent>
    </Layout>
  );
}
