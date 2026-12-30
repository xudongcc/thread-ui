import { ProgressRing } from "@/components/thread-ui/progress-ring";

const Example = () => (
  <div className="flex items-center gap-4">
    <ProgressRing aria-label="Queued" color="gray" value={0} />
    <ProgressRing aria-label="Uploading" color="blue" value={54} />
    <ProgressRing aria-label="Complete" color="green" value={100} />
    <ProgressRing aria-label="Preparing" value={null} />
  </div>
);

export default Example;
