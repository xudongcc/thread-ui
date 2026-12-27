import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/thread-ui/resizable";

export function ResizablePanelGroupExample() {
  return (
    <div className="h-40 w-72">
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel>
          <div className="p-3">Files</div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel>
          <div className="p-3">Preview</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
