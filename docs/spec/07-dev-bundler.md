# Step 7: Use webpack in dev

## Problem
On another Windows machine, `npm run dev` failed. Windows refused to load Next.js's native SWC binary ("not a valid Win32 application"), so Next.js fell back to its WebAssembly bindings. Turbopack does not support those bindings and crashed with "turbo.createProject is not supported by the wasm bindings". Webpack works with them, and the build script already uses webpack.

## Change
In package.json, change the `dev` script from `next dev --turbopack` to `next dev`. Change nothing else.

## Check before opening the PR
1. `npm run dev` starts and the list page loads with the seeded tasks.
2. `npm run lint` and `npm run build` pass with no errors or warnings.
3. Commit as `fix: use webpack in dev so it runs without native SWC` and open the PR.
