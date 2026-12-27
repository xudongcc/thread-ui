import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card, CardContent } from "@/components/thread-ui/card";
import {
  PageLayout,
  PageLayoutSection,
} from "@/components/thread-ui/page-layout";

const meta = {
  id: "components-pagelayout",
  title: "Layout/PageLayout",
  component: PageLayout,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A six-column container-query layout. Sections stack in narrow containers and use full, half, one-third, or two-thirds spans when space allows.",
      },
    },
  },
  render: (args) => (
    <PageLayout {...args}>
      <PageLayoutSection
        description="Review the details and comments."
        span="2/3"
        title="Task"
      >
        <Card>
          <CardContent>Task description</CardContent>
        </Card>
        <Card>
          <CardContent>Comments</CardContent>
        </Card>
      </PageLayoutSection>
      <PageLayoutSection span="1/3" title="Details">
        <Card>
          <CardContent>Properties</CardContent>
        </Card>
      </PageLayoutSection>
      <PageLayoutSection>
        <Card>
          <CardContent>Full-width section</CardContent>
        </Card>
      </PageLayoutSection>
    </PageLayout>
  ),
} satisfies Meta<typeof PageLayout>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  name: "Composition API",
};
export const EqualColumns: Story = {
  render: (args) => (
    <PageLayout {...args}>
      {["Profile", "Notifications"].map((label) => (
        <PageLayoutSection key={label} span="1/2">
          <Card>
            <CardContent>{label}</CardContent>
          </Card>
        </PageLayoutSection>
      ))}
    </PageLayout>
  ),
};
export const ThreeColumns: Story = {
  render: (args) => (
    <PageLayout {...args}>
      {["Overview", "Activity", "Members"].map((label) => (
        <PageLayoutSection key={label} span="1/3">
          <Card>
            <CardContent>{label}</CardContent>
          </Card>
        </PageLayoutSection>
      ))}
    </PageLayout>
  ),
};
