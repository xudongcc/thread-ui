import { useState } from "react";
import { Button } from "@/components/thread-ui/button";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/thread-ui/alert";

export function AlertExample() {
  const [retry, setRetry] = useState(false);
  return (
    <Alert variant={retry ? "default" : "destructive"}>
      <AlertTitle>{retry ? "Saved" : "Unable to save"}</AlertTitle>
      <AlertDescription>
        {retry ? "Your draft is up to date." : "Your draft is still available."}
      </AlertDescription>
      {!retry && (
        <AlertAction>
          <Button size="sm" onClick={() => setRetry(true)}>
            Retry
          </Button>
        </AlertAction>
      )}
    </Alert>
  );
}
