# Forms

The form library owns the values, validation, resets, and submission. The field owns the label, required mark, hint, and
messages. Buildkit connects the two, and fixes the controls that don't work in a form as they are.

| UI library | React Hook Form                                                                       | TanStack Form                                                                     | Controls on their own                                                             |
| ---------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Fluent UI  | [`fluentui-react-hook-form`](../packages/fluentui/fluentui-react-hook-form/README.md) | [`fluentui-tanstack-form`](../packages/fluentui/fluentui-tanstack-form/README.md) | [`fluentui-form-controls`](../packages/fluentui/fluentui-form-controls/README.md) |
| shadcn     | [`shadcn-react-hook-form`](../packages/shadcn/shadcn-react-hook-form/README.md)       | [`shadcn-tanstack-form`](../packages/shadcn/shadcn-tanstack-form/README.md)       | [`shadcn-form-controls`](../packages/shadcn/shadcn-form-controls/README.md)       |

Everything a UI library's form packages share lives in its `-form-controls` package, which doesn't depend on a form
library. The packages above it hold only what differs: the `form` prop, the names each field accepts, and validation.

A new app from `buildkit create` can start with shadcn or Fluent UI. Either one comes with its form fields and a sample
form, on TanStack Form or React Hook Form. See the [catalog](../packages/tooling/catalog/README.md).

## The form

Each form library's package has a `Form` and a `FormError`:

```tsx
<Form form={form} onSubmit={save}>
  <InputField form={form} name="name" label="Name" required="Enter a name" />
  <FormError form={form} />
  <Button type="submit">Save</Button>
</Form>
```

- `Form` is a `form` element that validates before it saves. It turns off the browser's own messages, which would cover
  the fields' errors. With TanStack Form it takes no `onSubmit`, because `useForm` already has one.
- `FormError` shows an error about the whole form, such as a save that failed or a schema's check across several fields.
  It uses Fluent's `MessageBar` or shadcn's `FieldError`.
- `Form` leaves these to the app, as both form libraries do:
  - Stopping a second submit while the first one saves. Check the form library's `isSubmitting` in your button.
  - How the browser sends the form if someone submits it before the page's JavaScript runs. Without `method="post"`, the
    values go in the address, so add it to a form that asks for a password.
- Each README shows how to use a schema and how to report a failed save with its form library.

## Fields

Use a field from the package for your UI library and form library. It's named after the control it holds:

```tsx
<ComboboxField form={form} name="city" label="City" required="Choose a city" items={cities} />
```

- `required` with a message marks the field and shows the message when it's empty. `required` alone only marks it, for a
  form that a schema checks.
- The names and props follow the UI library. Fluent's choices are `options`, and its list is a dropdown. shadcn's are
  `items`, and its list is a select.
- Pass anything else for the field through `fieldProps`. With Fluent UI, that can be a message of the app's own, with
  `validationMessage` and `validationState`. The form's error replaces it.

## A control without a field

Connect it with `Controller` or `form.Field`. With Fluent UI, put it in Fluent's `Field` and pass the error as
`validationMessage`. `Field` then marks the control invalid and describes it with the message.

With shadcn, use `FormField` from `shadcn-form-controls`. shadcn's own `Field` doesn't link a control to its label,
hint, and error, so screen readers can't announce them. Spread `control` onto the element that takes focus:

```tsx
<FormField label="Email" required error={fieldState.error?.message}>
  {(control) => <Input {...field} {...control} />}
</FormField>
```

## What each form library leaves to you

The fields handle these for you. When you connect a control by hand, add them yourself:

| Behavior                                            | React Hook Form                                | TanStack Form                                                                                |
| --------------------------------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Clear an error while the field is corrected         | `mode: "onTouched"`                            | A form `onChange` listener that validates again                                              |
| Show every error on a first submit                  | Built in                                       | An `onSubmitInvalid` handler that calls `validateAllFields`, unless a schema checks the form |
| Focus the first invalid field after a failed submit | Built in, through `field.ref`                  | An `onSubmitInvalid` handler that looks inside the submitted form                            |
| Lock a field but keep its value                     | `disabled` on the control, not on `Controller` | `disabled` on the control                                                                    |

## Adding a control

Add a control to the UI library's `-form-controls` package, with the shared `value` and `onChange` props. It then needs
one line in the `fields.ts` of each form library's package.

Check it with the scenarios in `apps/behavior-storybook/src/forms/checkField.ts`. They cover saving, validating, server
errors, resetting, and disabling, along with labels, messages, and focus.

Each field has a story per form library that runs those scenarios in Chromium with accessibility checks. Run them from
`apps/behavior-storybook`:

```sh
pnpm exec vp test run src/forms
```

CI runs every story. They're slower than unit tests, so they aren't part of `pnpm verify` or the Git hooks. The first
run needs Playwright's Chromium, from `pnpm exec playwright install chromium`.
