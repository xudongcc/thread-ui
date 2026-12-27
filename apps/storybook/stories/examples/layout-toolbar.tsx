import { CircleHelpIcon } from "lucide-react";
import { useState } from "react";
import type { LayoutProps } from "@/components/thread-ui/layout";
import {
  Layout,
  LayoutContent,
  LayoutSidebar,
} from "@/components/thread-ui/layout";
import { Page } from "@/components/thread-ui/page";
import { Button } from "@/components/ui/button";
import { SidebarContent } from "@/components/ui/sidebar";

export function LayoutToolbarExample(args: LayoutProps) {
  const [status, setStatus] = useState("No changes");
  return (
    <Layout {...args}>
      <LayoutSidebar collapsible="icon">
        <SidebarContent>
          <div className="p-4">Projects</div>
        </SidebarContent>
      </LayoutSidebar>
      <LayoutContent
        mobileNavigation="toolbar"
        toolbarAction={
          <Button
            aria-label="Help"
            size="icon-lg"
            type="button"
            variant="outline"
            onClick={() => setStatus("Select Create to add a project.")}
          >
            <CircleHelpIcon aria-hidden className="size-5" />
          </Button>
        }
      >
        <Page
          description="Manage active projects."
          mobileHeader="compact"
          title="Projects"
          primaryAction={{
            label: "Create",
            onAction: () => setStatus("Project created"),
          }}
          secondaryActions={[
            { label: "Export", onAction: () => setStatus("Projects exported") },
          ]}
        >
          <p role="status">{status}</p>
        </Page>
      </LayoutContent>
    </Layout>
  );
}
