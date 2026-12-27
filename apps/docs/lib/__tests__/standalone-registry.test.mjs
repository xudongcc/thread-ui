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

test("Button installs with Base UI and CVA without shadcn components", async () => {
  const button = await getItem("button");
  assert.deepEqual(button.registryDependencies, []);
  for (const dependency of [
    "@base-ui/react",
    "class-variance-authority",
    "lucide-react",
  ]) {
    assert.ok(
      button.dependencies.some((item) => item.startsWith(dependency + "@")),
    );
  }
});

test("Card installs independently of shadcn Card and Page Layout", async () => {
  const card = await getItem("card");
  assert.deepEqual(card.registryDependencies, []);
  assert.deepEqual(card.dependencies, []);
  assert.deepEqual(
    card.files.map((file) => file.target),
    ["components/thread-ui/card/index.tsx"],
  );
  assert.doesNotMatch(card.files[0].content, /components\/ui\/card/);
});

test("List and Select install a complete Thread UI dependency tree without shadcn components", async () => {
  const graph = {
    list: ["select"],
    select: ["field"],
    field: ["label", "separator"],
    label: [],
    separator: [],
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
      item.dependencies.some((dep) =>
        dep.startsWith("class-variance-authority@"),
      ),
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
