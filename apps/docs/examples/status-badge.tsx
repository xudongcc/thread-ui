import { StatusBadge } from "@/components/thread-ui/status-badge";

const Example = () => (
  <div className="flex flex-wrap items-center gap-3">
    <StatusBadge>Draft</StatusBadge>
    <StatusBadge progress={0}>Queued</StatusBadge>
    <StatusBadge color="blue" progress={54}>
      Uploading
    </StatusBadge>
    <StatusBadge color="green" progress={100}>
      Complete
    </StatusBadge>
  </div>
);

export default Example;
