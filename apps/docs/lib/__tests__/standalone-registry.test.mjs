import assert from "node:assert/strict";
import { resolve } from "node:path";
import { test } from "node:test";
import process from "node:process";
import { registryItemSchema } from "shadcn/schema";
import { getPackage, getPackageNames } from "../package.ts";

async function getItem(name) {
  const cwd = process.cwd();
  try {
    process.chdir(resolve(import.meta.dirname, "../.."));
    assert.ok((await getPackageNames()).includes(name));
    return registryItemSchema.parse(await getPackage(name));
  } finally {
    process.chdir(cwd);
  }
}

test("Button installs with Base UI and Tailwind Variants without shadcn components", async () => {
  const button = await getItem("button");
  assert.deepEqual(button.registryDependencies, [
    "https://thread-ui.vercel.app/r/common.json",
  ]);
  for (const dependency of [
    "@base-ui/react",
    "tailwind-variants",
    "lucide-react",
  ]) {
    assert.ok(
      button.dependencies.some((item) => item.startsWith(dependency + "@")),
    );
  }
});

test("SaveBar installs TanStack Form and localized actions without a router", async () => {
  const bar = await getItem("save-bar");
  assert.deepEqual(bar.registryDependencies, [
    "https://thread-ui.vercel.app/r/button.json",
    "https://thread-ui.vercel.app/r/layout.json",
    "https://thread-ui.vercel.app/r/locales.json",
  ]);
  assert.deepEqual(
    bar.files.map((file) => file.target),
    ["components/thread-ui/save-bar/index.tsx"],
  );
  const layout = await getItem("layout");
  assert.ok(
    layout.files.some((file) =>
      file.content.includes("export function LayoutTopOverlay"),
    ),
  );
  for (const name of ["@tanstack/react-form", "react-i18next"]) {
    assert.ok(bar.dependencies.some((dep) => dep.startsWith(name + "@")));
  }
  assert.doesNotMatch(
    bar.files[0].content,
    /useUnsavedChanges|@tanstack\/react-router/,
  );
});

test("DataTable ships the column hook alongside the renderer", async () => {
  const table = await getItem("data-table");
  assert.ok(
    table.files.some(
      (file) =>
        file.target === "components/thread-ui/data-table/use-table-columns.tsx",
    ),
  );
});

test("Card installs independently of shadcn Card and Page Layout", async () => {
  const card = await getItem("card");
  assert.deepEqual(card.registryDependencies, []);
  assert.deepEqual(
    card.dependencies.map((item) => item.split("@")[0]),
    ["tailwind-variants"],
  );
  assert.deepEqual(
    card.files.map((file) => file.target),
    ["components/thread-ui/card/index.tsx"],
  );
  assert.doesNotMatch(card.files[0].content, /components\/ui\/card/);
});

test("List and Select install a complete Thread UI dependency tree without shadcn components", async () => {
  const graph = {
    list: ["select"],
    select: ["common", "field"],
    field: ["label", "separator"],
    label: [],
    separator: ["common"],
  };
  for (const [name, dependencies] of Object.entries(graph)) {
    const item = await getItem(name);
    assert.deepEqual(
      item.registryDependencies,
      dependencies.map(
        (dep) => "https://thread-ui.vercel.app/r/" + dep + ".json",
      ),
    );
    assert.ok(
      item.dependencies.some((dep) => dep.startsWith("tailwind-variants@")),
    );
    const sources =
      name === "select" ? ["index.tsx", "primitives.tsx"] : ["index.tsx"];
    assert.deepEqual(
      item.files.map((file) => file.target).sort(),
      sources.map((source) => "components/thread-ui/" + name + "/" + source),
    );
    for (const file of item.files) {
      assert.doesNotMatch(file.content, /components\/ui\//);
      for (const [, dep] of file.content.matchAll(
        /from "(@base-ui\/react|lucide-react)(?:\/[^"]*)?"/g,
      )) {
        assert.ok(
          item.dependencies.some((specifier) =>
            specifier.startsWith(dep + "@"),
          ),
          name + " needs " + dep,
        );
      }
    }
  }
});

test("every registry dependency resolves locally without shadcn UI imports", async () => {
  const cwd = process.cwd();
  process.chdir(resolve(import.meta.dirname, "../.."));
  try {
    const names = new Set([...(await getPackageNames()), "locales"]);
    const graph = new Map();
    for (const name of names) {
      const item = registryItemSchema.parse(await getPackage(name));
      for (const dep of item.dependencies ?? []) {
        assert.doesNotMatch(
          dep,
          /^(?:class-variance-authority|cn)(?:@|$)/,
          name,
        );
      }
      const deps = new Set();
      for (const url of item.registryDependencies ?? []) {
        const match =
          /^https:\/\/thread-ui\.vercel\.app\/r\/([\w-]+)\.json$/.exec(url);
        assert.ok(
          match && names.has(match[1]),
          `${name} installs unknown dependency ${url}`,
        );
        deps.add(match[1]);
      }
      graph.set(name, deps);
      for (const file of item.files ?? []) {
        const source = file.content ?? "";
        assert.doesNotMatch(
          source,
          /@\/lib\/utils|class-variance-authority|from ["']cn["']/,
          file.path,
        );
        if (source.includes('from "tailwind-variants"')) {
          assert.ok(
            item.dependencies?.some((dep) =>
              dep.startsWith("tailwind-variants@"),
            ),
            name,
          );
        }
        assert.doesNotMatch(
          source,
          /@\/components\/ui\/|@repo\/shadcn-ui/,
          `${name}/${file.path}`,
        );
        for (const [, target] of source.matchAll(
          /@\/(?:components\/thread-ui|hooks)\/([\w-]+)/g,
        )) {
          assert.ok(
            name === target || deps.has(target),
            `${name} must install ${target}`,
          );
        }
      }
    }
    const checked = new Set();
    function visit(name, path = []) {
      if (checked.has(name)) return;
      assert.ok(!path.includes(name), [...path, name].join(" -> "));
      for (const dependency of graph.get(name))
        visit(dependency, [...path, name]);
      checked.add(name);
    }
    for (const name of names) visit(name);
  } finally {
    process.chdir(cwd);
  }
});

test("only the conversation scroller installs the unstyled React primitive", async () => {
  for (const name of ["alert", "bubble", "message", "message-scroller"]) {
    const item = await getItem(name);
    assert.ok(
      item.dependencies.some((dep) => dep.startsWith("tailwind-variants@")),
    );
    assert.equal(
      item.dependencies.some((dep) => dep.startsWith("@shadcn/react@")),
      name === "message-scroller",
    );
    assert.deepEqual(
      item.registryDependencies,
      name === "message-scroller"
        ? ["button", "common"].map(
            (part) => `https://thread-ui.vercel.app/r/${part}.json`,
          )
        : [],
    );
  }
});

test("DataFilter includes saved view controls, public types and dialogs", async () => {
  const item = await getItem("data-filter");
  assert.ok(
    item.registryDependencies.includes(
      "https://thread-ui.vercel.app/r/time-picker.json",
    ),
  );
  assert.ok(
    item.registryDependencies.includes(
      "https://thread-ui.vercel.app/r/dialog.json",
    ),
  );
  for (const path of [
    "utils/data-filter-date-time.ts",
    "components/data-filter-time.tsx",
    "types/data-filter-views.ts",
    "use-data-filter-views.ts",
    "components/data-filter-display.tsx",
    "components/data-filter-columns.tsx",
    "components/data-filter-search.tsx",
    "components/data-filter-view-picker.tsx",
    "components/data-filter-view-bar.tsx",
    "components/data-filter-view-dialog.tsx",
  ]) {
    assert.ok(
      item.files.some(
        (file) => file.target === "components/thread-ui/data-filter/" + path,
      ),
      path,
    );
  }
});

test("useDataView installs the filter, table, and its helper files under the hooks alias", async () => {
  const item = await getItem("use-data-view");
  assert.equal(item.type, "registry:hook");
  assert.deepEqual(item.registryDependencies, [
    "https://thread-ui.vercel.app/r/data-filter.json",
    "https://thread-ui.vercel.app/r/data-table.json",
  ]);
  assert.deepEqual(item.files.map((file) => file.target).sort(), [
    "@hooks/data-view-columns.ts",
    "@hooks/use-data-request.ts",
    "@hooks/use-data-view.ts",
    "@hooks/use-stable-search-value.ts",
  ]);
  assert.ok(item.files.every((file) => file.type === "registry:hook"));
  // shadcn redirects a bare data-filter path to the component file, which
  // does not export the filter value and column types from the public index.
  for (const file of item.files) {
    assert.doesNotMatch(
      file.content,
      /from "@\/components\/thread-ui\/data-filter"/,
    );
  }
  assert.ok(
    item.devDependencies.some((dep) => dep.startsWith("@types/lodash-es@")),
  );
  assert.ok(
    item.files.every(
      (file) =>
        !/@repo\/|@\/gql|@\/app|@tanstack\/react-router/.test(file.content),
    ),
  );
});

test("MarkdownInput installs the form shell around an independent MarkdownEditor", async () => {
  const editor = await getItem("markdown-editor");
  const input = await getItem("markdown-input");
  assert.deepEqual(
    input.registryDependencies,
    ["field", "markdown-editor", "textarea"].map(
      (name) => `https://thread-ui.vercel.app/r/${name}.json`,
    ),
  );
  assert.deepEqual(
    editor.registryDependencies,
    ["button", "checkbox", "locales", "tooltip"].map(
      (name) => `https://thread-ui.vercel.app/r/${name}.json`,
    ),
  );
  for (const name of [
    "platejs",
    "@platejs/markdown",
    "@platejs/ai",
    "@ai-sdk/react",
    "ai",
    "react-dnd-touch-backend",
  ]) {
    assert.ok(
      editor.dependencies.some((dep) => dep.startsWith(name + "@")),
      name,
    );
  }
  for (const file of [
    "index.tsx",
    "editor.tsx",
    "slash-command.tsx",
    "writing-menu.tsx",
    "insert-images.ts",
    "plugins.tsx",
    "features.ts",
    "blocks.tsx",
  ]) {
    assert.ok(
      editor.files.some(
        (item) =>
          item.target === "components/thread-ui/markdown-editor/" + file,
      ),
      file,
    );
  }
  for (const file of [...editor.files, ...input.files]) {
    assert.doesNotMatch(
      file.content,
      /@\/app\/|@\/gql\/|useAbility|\/issues\/writing|\/projects\/writing/,
    );
  }
});
