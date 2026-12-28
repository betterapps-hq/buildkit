# @buildkitgg/storybook-config

Shared Storybook 11 configuration for React and Vite: a base `main` config with the accessibility and Vitest addons, a
base preview, and frames that give example stories a consistent layout.

```sh
pnpm add -D @buildkitgg/storybook-config storybook @storybook/react-vite
```

Your app installs `storybook` for its CLI and `@storybook/react-vite` for story types such as `Meta` and `StoryObj`.
Keep both on the Storybook version this package depends on. The app also needs React 19.2 or later, and TypeScript 5.9,
6, or 7.1 or later. Storybook uses TypeScript to find your components' props, which TypeScript 7.0 can't do.

## Main config

`defineMain` merges your config onto the base. Arrays such as `addons` are concatenated and objects are merged deeply,
so add only what your Storybook needs:

```ts
// .storybook/main.ts
import { defineMain } from "@buildkitgg/storybook-config/main"

export default defineMain({
  stories: ["../src/**/*.stories.tsx"]
})
```

The base uses the `@storybook/react-vite` framework, adds `@storybook/addon-a11y` and `@storybook/addon-vitest`, and
turns off telemetry and `project.json`, the metadata file whose generation can hang builds on Windows. Your app doesn't
install those addons: the base names them by path, from this package's own dependencies, because Storybook resolves
names from your app's folder, where pnpm doesn't put them. Add app-specific addons, such as Chromatic's, under `addons`
yourself.

To set the framework's options, leave out its `name`. A name of your own replaces the base's path:

```ts
export default defineMain({
  stories: ["../src/**/*.stories.tsx"],
  framework: { options: { builder: { viteConfigPath: ".storybook/vite.config.ts" } } }
})
```

Order the sidebar with `storySorts` here. Storybook doesn't read a sort order from the preview.

Run the Vitest addon's story tests in CI only. They're too slow to run on every local test pass, so keep them out of the
test project your app runs locally.

## Preview

`definePreview` merges your annotations onto the base preview, which runs the accessibility addon's checks and matches
`color` and `date` controls by argument name. Decorators are concatenated and parameters merged deeply:

```tsx
// .storybook/preview.tsx
import { definePreview } from "@buildkitgg/storybook-config/preview"

export default definePreview({
  parameters: { layout: "fullscreen" },
  decorators: [(Story) => <Story />]
})
```

## Example frames

`ExampleFrame` wraps a story in a heading made from its `group` and `title`, an optional `description`, and an optional
disclosure that shows the `code` you pass. `ExampleResult` labels the outcome of an action next to it:

```tsx
import { ExampleFrame, ExampleResult } from "@buildkitgg/storybook-config/examples"

export const Saved = () => (
  <ExampleFrame group="Forms" title="Save" description="Shows the saved state after submitting.">
    <button type="submit">Save</button>
    <ExampleResult>Saved</ExampleResult>
  </ExampleFrame>
)
```

Importing `@buildkitgg/storybook-config/examples` also loads the frames' stylesheet.
