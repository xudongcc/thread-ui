"use client";

import { toast } from "@/components/thread-ui/toast";
import { Button } from "@/components/thread-ui/button";

const Example = () => (
  <Button
    variant="outline"
    onClick={() => {
      toast.add({
        title: "Event Created",
        description: "Your event has been scheduled for tomorrow at 10:00 AM.",
      });
    }}
  >
    Show Toast with Description
  </Button>
);

export default Example;
