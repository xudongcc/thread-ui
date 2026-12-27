import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentTitle,
} from "@/components/thread-ui/attachment";

export function AttachmentExample() {
  return (
    <Attachment>
      <AttachmentContent>
        <AttachmentTitle>Brief.pdf</AttachmentTitle>
        <AttachmentDescription>240 KB</AttachmentDescription>
      </AttachmentContent>
    </Attachment>
  );
}
