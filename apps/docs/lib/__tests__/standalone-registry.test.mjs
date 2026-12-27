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

test("List uses shadcn Select for choices and owns its row layout", async () => {
  const list = await getItem("list");
  assert.deepEqual(list.registryDependencies, ["select"]);
  assert.deepEqual(
    list.files.map((file) => file.target),
    ["components/thread-ui/list/index.tsx"],
  );
  for (const dependency of [
    "@base-ui/react",
    "class-variance-authority",
    "lucide-react",
  ]) {
    assert.ok(
      list.dependencies.some((item) => item.startsWith(dependency + "@")),
    );
  }
});
