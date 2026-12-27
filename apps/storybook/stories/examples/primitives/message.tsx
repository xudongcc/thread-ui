import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from "@/components/thread-ui/message";

export function MessageExample() {
  return (
    <MessageGroup>
      <Message>
        <MessageAvatar aria-hidden>AC</MessageAvatar>
        <MessageContent>
          <MessageHeader>Alex Chen</MessageHeader>
          <p>Can you review the changes?</p>
          <MessageFooter>12:40</MessageFooter>
        </MessageContent>
      </Message>
      <Message align="end">
        <MessageContent>
          <MessageHeader>You</MessageHeader>
          <p>Approved.</p>
          <MessageFooter>12:42</MessageFooter>
        </MessageContent>
      </Message>
    </MessageGroup>
  );
}
