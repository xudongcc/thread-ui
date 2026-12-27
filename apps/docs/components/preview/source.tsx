"use client";

import { SiReact } from "react-icons/si";
import type { BundledLanguage } from "@/components/thread-ui/code-block";
import {
  CodeBlock,
  CodeBlockBody,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockItem,
} from "@/components/thread-ui/code-block";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/thread-ui/accordion";

interface PreviewSourceProps {
  source: { name: string; source: string }[];
}

export const PreviewSource = ({ source }: PreviewSourceProps) => (
  <Accordion defaultValue={[source.at(0)?.name]}>
    {source.map(({ name, source }) => (
      <AccordionItem key={name} value={name}>
        <AccordionTrigger className="bg-secondary rounded-none px-4">
          <div className="flex items-center gap-2 text-sm">
            <SiReact className="text-muted-foreground size-4" />
            <span>{name}</span>
          </div>
        </AccordionTrigger>
        <AccordionContent
          className="overflow-visible"
          style={{ overflow: "visible" }}
        >
          <CodeBlock
            className="overflow-visible rounded-none border-none"
            defaultValue="tsx"
            data={[
              {
                language: "tsx",
                filename: name,
                code: source,
              },
            ]}
          >
            <div className="sticky top-0 z-1">
              <CodeBlockCopyButton className="absolute top-1 right-1.5" />
            </div>
            <CodeBlockBody>
              {(item) => (
                <CodeBlockItem key={item.language} value={item.language}>
                  <CodeBlockContent language={item.language as BundledLanguage}>
                    {item.code}
                  </CodeBlockContent>
                </CodeBlockItem>
              )}
            </CodeBlockBody>
          </CodeBlock>
        </AccordionContent>
      </AccordionItem>
    ))}
  </Accordion>
);
