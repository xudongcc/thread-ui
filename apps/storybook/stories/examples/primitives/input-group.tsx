import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/thread-ui/input-group";

export function InputGroupExample() {
  return (
    <InputGroup className="w-64">
      <InputGroupInput aria-label="Duration" />
      <InputGroupAddon align="inline-end">
        <InputGroupText>days</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  );
}
