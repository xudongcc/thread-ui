import { Button } from "@/components/thread-ui/button";
import {
  ButtonGroup,
  ButtonGroupSeparator,
} from "@/components/thread-ui/button-group";

export function ButtonGroupExample() {
  return (
    <ButtonGroup aria-label="History">
      <Button variant="outline">Undo</Button>
      <ButtonGroupSeparator />
      <Button disabled variant="outline">
        Redo
      </Button>
    </ButtonGroup>
  );
}
