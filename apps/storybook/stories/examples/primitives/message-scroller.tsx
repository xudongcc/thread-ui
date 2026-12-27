import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/thread-ui/message-scroller";

export function MessageScrollerExample() {
  return (
    <div className="h-64 w-72">
      <MessageScrollerProvider autoScroll defaultScrollPosition="end">
        <MessageScroller>
          <MessageScrollerViewport>
            <MessageScrollerContent aria-label="Updates" role="log">
              {Array.from({ length: 16 }, (_, i) => (
                <MessageScrollerItem key={i} messageId={String(i)}>
                  Update {i + 1}
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton aria-label="First update" direction="start" />
          <MessageScrollerButton aria-label="Latest update" />
        </MessageScroller>
      </MessageScrollerProvider>
    </div>
  );
}
