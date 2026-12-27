import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/thread-ui/tabs";

export function TabsExample() {
  return (
    <Tabs defaultValue="preview">
      <TabsList aria-label="View">
        <TabsTrigger value="preview">Preview</TabsTrigger>
        <TabsTrigger value="code">Code</TabsTrigger>
      </TabsList>
      <TabsContent value="preview">Example</TabsContent>
      <TabsContent value="code">Source</TabsContent>
    </Tabs>
  );
}
