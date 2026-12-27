import type { ControlValue, FieldControl, FieldControlProps, FieldOptions } from "@buildkitgg/fluentui-form-controls"
import type { ReactNode } from "react"
import type { Control, FieldPathByValue, FieldValues, UseControllerProps, UseFormTrigger } from "react-hook-form"

export type ReactHookFormOptions<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, unknown>,
  TContext,
  TTransformedValues
> = FieldOptions &
  Pick<UseControllerProps<TValues, TName, TTransformedValues>, "defaultValue" | "shouldUnregister"> & {
    /** What `useForm` or `useFormContext` returned. */
    form: { control: Control<TValues, TContext, TTransformedValues>; trigger: UseFormTrigger<TValues> }
    /** A field in the form that holds this control's kind of value. */
    name: TName
    /** React Hook Form's own rules. For a required field, give `required` a message instead. */
    rules?: Omit<NonNullable<UseControllerProps<TValues, TName, TTransformedValues>["rules"]>, "required">
  }

/** Options for a form whose values aren't known, as inside this package. */
export type AnyReactHookFormOptions = ReactHookFormOptions<FieldValues, string, unknown, unknown>

/** A Fluent control connected to React Hook Form. It takes the control's own props too. */
export type ReactHookFormField<TControlProps extends FieldControl> = <
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, ControlValue<TControlProps> | null | undefined>,
  TContext,
  TTransformedValues
>(
  props: Omit<FieldControlProps<TControlProps>, keyof AnyReactHookFormOptions> &
    ReactHookFormOptions<TValues, TName, TContext, TTransformedValues>
) => ReactNode
