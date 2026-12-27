# Verify the installed item

Use `apps/docs/lib/package.ts` to trace file discovery, dependency extraction and targets. `apps/docs/lib/registry-search.ts` serves search metadata. A matching search result alone cannot prove a working install.

| Source                    | Check in a consumer                                                          |
| ------------------------- | ---------------------------------------------------------------------------- |
| `components/<name>/`      | Component files under `components/thread-ui/<name>/` and required primitives |
| `hooks/<name>/<name>.ts`  | `registry:hook` resolves the configured hooks alias                          |
| `libs/<name>/<name>.ts`   | `registry:lib` resolves the configured lib alias                             |
| `themes/<name>/theme.css` | `registry:theme` merges tokens and CSS into the configured stylesheet        |

UI imports resolve under `@/components/thread-ui/`. Declare each dependency in the owning package, including `@repo/use-mobile` for the mobile hook. The registry derives transitive item URLs from those manifests. Check the standalone registry suite for cycles, undeclared edges and vendor imports. Keep the optional shadcn reference outside application and test paths.

Keep each public name unique across groups and give the item its own package manifest. Check runtime dependencies against the imports. Keep test tools out of consumer dependencies and fixtures inside `__tests__/`.

## Example: add a non-React utility

Follow `libs/graphql-connection/`. Test its public behavior in the package, then use `apps/docs/lib/__tests__/resource-registry.test.mjs` as the integration example. Verify search by name and type, inspect `/r/<name>.json` for files and dependencies, and install into a disposable app with custom aliases. Type-check an import at the resulting path.

Run `node --test apps/docs/lib/__tests__/*.test.mjs`. For theme work see `theme-registry.test.mjs` in that suite for repeat installation, preserved custom CSS and compilation. Test local changes against the local registry before relying on a deployed URL.
