import assert from "node:assert/strict";
import { test } from "node:test";
import process from "node:process";
import { registryItemSchema } from "shadcn/schema";
import { getPackage, getPackageNames } from "../package.ts";

test("Card installs independently of shadcn Card and Page Layout", async () => {
  const cwd = process.cwd();
  try {
    process.chdir("apps/docs");
    assert.ok((await getPackageNames()).includes("card"));
    const card = registryItemSchema.parse(await getPackage("card"));
    assert.deepEqual(card.registryDependencies, []);
    assert.deepEqual(card.dependencies, []);
    assert.deepEqual(
      card.files.map((file) => file.target),
      ["components/thread-ui/card/index.tsx"],
    );
    assert.doesNotMatch(card.files[0].content, /components\/ui\/card/);
  } finally {
    process.chdir(cwd);
  }
});
