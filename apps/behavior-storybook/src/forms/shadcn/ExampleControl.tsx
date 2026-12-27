import {
  ControlledCombobox,
  ControlledRadioGroup,
  ControlledSlider,
  ControlledToggleGroup,
  FormField,
  type FormFieldProps
} from "@buildkitgg/shadcn-form-controls"
import { Checkbox } from "@buildkitgg/shadcn/checkbox"
import { Field, FieldLabel } from "@buildkitgg/shadcn/field"
import { Input } from "@buildkitgg/shadcn/input"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@buildkitgg/shadcn/input-otp"
import { NativeSelect, NativeSelectOption } from "@buildkitgg/shadcn/native-select"
import { RadioGroupItem } from "@buildkitgg/shadcn/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@buildkitgg/shadcn/select"
import { Switch } from "@buildkitgg/shadcn/switch"
import { Textarea } from "@buildkitgg/shadcn/textarea"
import { ToggleGroupItem } from "@buildkitgg/shadcn/toggle-group"
import { DatePicker } from "./DatePicker.js"
import {
  alignments,
  cities,
  countries,
  fieldText,
  plans,
  roles,
  topics,
  type ExampleFieldName,
  type StartingValues
} from "./exampleFields.js"
import { onBlurUnlessOpen } from "./onBlurUnlessOpen.js"

/** What either form library passes to a control. */
type FieldBinding<TName extends ExampleFieldName> = {
  name: TName
  value: StartingValues[TName]
  onChange: (value: StartingValues[TName]) => void
  onBlur: () => void
  disabled: boolean
  /** React Hook Form focuses an invalid field through this. */
  ref?: (element: HTMLElement | null) => void
}

/** The same for any of the controls, where `name` says which. */
export type AnyFieldBinding = { [TName in ExampleFieldName]: FieldBinding<TName> }[ExampleFieldName]

type ExampleControlProps = Pick<FormFieldProps, "error" | "hint" | "required"> & { field: AnyFieldBinding }

/** Any one of shadcn's controls in a `FormField`, wired as an app would. */
export function ExampleControl({ field, ...options }: ExampleControlProps) {
  const { name, onBlur, disabled, ref } = field
  const fieldProps = { ...options, label: fieldText[name].label, "data-disabled": disabled }
  const focusProps = { ref, onBlur, disabled }

  switch (field.name) {
    case "input":
      return (
        <FormField {...fieldProps}>
          {(control) => (
            <Input
              {...control}
              {...focusProps}
              name={name}
              value={field.value ?? ""}
              onChange={(event) => field.onChange(event.target.value)}
            />
          )}
        </FormField>
      )

    case "textarea":
      return (
        <FormField {...fieldProps}>
          {(control) => (
            <Textarea
              {...control}
              {...focusProps}
              name={name}
              value={field.value ?? ""}
              onChange={(event) => field.onChange(event.target.value)}
            />
          )}
        </FormField>
      )

    case "inputOtp":
      return (
        <FormField {...fieldProps}>
          {(control) => (
            <InputOTP
              {...control}
              {...focusProps}
              name={name}
              maxLength={4}
              value={field.value ?? ""}
              onChange={field.onChange}
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} aria-invalid={control["aria-invalid"]} />
                <InputOTPSlot index={1} aria-invalid={control["aria-invalid"]} />
                <InputOTPSlot index={2} aria-invalid={control["aria-invalid"]} />
                <InputOTPSlot index={3} aria-invalid={control["aria-invalid"]} />
              </InputOTPGroup>
            </InputOTP>
          )}
        </FormField>
      )

    case "nativeSelect":
      return (
        <FormField {...fieldProps}>
          {(control) => (
            <NativeSelect
              {...control}
              {...focusProps}
              name={name}
              value={field.value ?? ""}
              onChange={(event) => field.onChange(event.target.value)}
            >
              <NativeSelectOption value="">None</NativeSelectOption>
              {countries.map((country) => (
                <NativeSelectOption key={country.value} value={country.value}>
                  {country.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          )}
        </FormField>
      )

    case "select":
      return (
        <FormField {...fieldProps}>
          {(control) => (
            <Select
              items={roles}
              name={name}
              value={field.value ?? null}
              onValueChange={field.onChange}
              onOpenChange={(isOpen) => {
                if (!isOpen) {
                  onBlur()
                }
              }}
              disabled={disabled}
            >
              <SelectTrigger {...control} {...focusProps} onBlur={onBlurUnlessOpen(onBlur)}>
                <SelectValue placeholder="None" />
              </SelectTrigger>
              <SelectContent>
                {roles.map((role) => (
                  <SelectItem key={role.value} value={role.value}>
                    {role.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </FormField>
      )

    case "combobox":
      return (
        <FormField {...fieldProps}>
          {(control) => <ControlledCombobox {...field} {...control} items={cities} placeholder="Search cities" />}
        </FormField>
      )

    case "comboboxChips":
      return (
        <FormField {...fieldProps}>
          {(control) => (
            <ControlledCombobox {...field} {...control} multiple items={topics} placeholder="Search topics" />
          )}
        </FormField>
      )

    case "datePicker":
      return (
        <FormField {...fieldProps}>
          {(control) => <DatePicker {...focusProps} control={control} value={field.value} onChange={field.onChange} />}
        </FormField>
      )

    case "checkbox":
      return (
        <FormField {...fieldProps} orientation="horizontal" controlPosition="start">
          {(control) => (
            <Checkbox
              {...control}
              {...focusProps}
              name={name}
              checked={field.value ?? false}
              onCheckedChange={field.onChange}
            />
          )}
        </FormField>
      )

    case "switch":
      return (
        <FormField {...fieldProps} orientation="horizontal">
          {(control) => (
            <Switch
              {...control}
              {...focusProps}
              name={name}
              checked={field.value ?? false}
              onCheckedChange={field.onChange}
            />
          )}
        </FormField>
      )

    case "radioGroup":
      return (
        <FormField {...fieldProps}>
          {(control) => (
            <ControlledRadioGroup {...field} {...control}>
              {plans.map((plan) => (
                <Field key={plan.value} orientation="horizontal">
                  <RadioGroupItem
                    id={`${control.id}-${plan.value}`}
                    value={plan.value}
                    disabled={plan.disabled}
                    aria-invalid={control["aria-invalid"]}
                  />
                  <FieldLabel htmlFor={`${control.id}-${plan.value}`}>{plan.label}</FieldLabel>
                </Field>
              ))}
            </ControlledRadioGroup>
          )}
        </FormField>
      )

    case "toggleGroup":
      return (
        <FormField {...fieldProps}>
          {(control) => (
            <ControlledToggleGroup {...field} {...control} variant="outline">
              {alignments.map((alignment) => (
                <ToggleGroupItem key={alignment.value} value={alignment.value} aria-invalid={control["aria-invalid"]}>
                  {alignment.label}
                </ToggleGroupItem>
              ))}
            </ControlledToggleGroup>
          )}
        </FormField>
      )

    case "slider":
      return (
        <FormField {...fieldProps}>{(control) => <ControlledSlider {...field} {...control} max={100} />}</FormField>
      )
  }
}
