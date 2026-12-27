import { useState } from "react";
import { Button } from "@/components/thread-ui/button";
import {
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleReactions,
} from "@/components/thread-ui/bubble";

export function BubbleExample() {
  const [liked, setLiked] = useState(false);
  return (
    <BubbleGroup>
      <Bubble align="end" variant="muted">
        <BubbleContent>Is the release ready?</BubbleContent>
      </Bubble>
      <Bubble variant="outline">
        <BubbleContent>Yes, all checks passed.</BubbleContent>
        <BubbleReactions>
          <Button
            aria-label="Like reply"
            aria-pressed={liked}
            size="sm"
            variant="ghost"
            onClick={() => setLiked(!liked)}
          >
            {liked ? "Liked" : "Like"}
          </Button>
        </BubbleReactions>
      </Bubble>
    </BubbleGroup>
  );
}
