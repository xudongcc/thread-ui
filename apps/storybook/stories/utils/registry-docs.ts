/** Use the same namespace and import alias as an installed component. */
export function registryDocs(name: string, symbols: string, usage: string) {
  const imports = symbols.includes(",")
    ? `\n  ${symbols.split(", ").join(",\n  ")},\n`
    : ` ${symbols} `;
  return `${usage}

### Installation

\`\`\`sh
pnpm dlx shadcn@latest add @thread-ui/${name}
\`\`\`

### Usage

\`\`\`tsx
import {${imports}} from "@/components/thread-ui/${name}";
\`\`\``;
}
