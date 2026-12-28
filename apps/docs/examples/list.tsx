"use client";

import { Languages, UserRound } from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/thread-ui/card";
import {
  List,
  ListItem,
  ListItemValue,
  ListSelect,
} from "@/components/thread-ui/list";

export default function Example() {
  const [language, setLanguage] = useState("en");
  return (
    <Card flush className="max-w-md">
      <List aria-label="Preferences">
        <ListItem
          actions={<ListItemValue>Alex</ListItemValue>}
          icon={<UserRound />}
          render={<a href="#profile" />}
        >
          Profile
        </ListItem>
        <ListSelect
          description="Choose a display language."
          icon={<Languages />}
          label="Language"
          value={language}
          items={[
            { value: "en", label: "English" },
            { value: "zh", label: "中文" },
          ]}
          onValueChange={(next) => {
            if (next !== null) setLanguage(next);
          }}
        />
      </List>
    </Card>
  );
}
