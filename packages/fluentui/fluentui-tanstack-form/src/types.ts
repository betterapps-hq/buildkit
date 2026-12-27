import type { ControlValue, FieldControl, FieldControlProps, FieldOptions } from "@buildkitgg/fluentui-form-controls"
import type {
  AnyFormApi,
  DeepKeys,
  DeepKeysOfType,
  DeepValue,
  FieldAsyncValidateOrFn,
  FieldListeners,
  FieldValidateOrFn,
  FieldValidators
} from "@tanstack/react-form"
import type { ReactNode } from "react"

type Sync<TValues, TName extends DeepKeys<TValues>> = FieldValidateOrFn<TValues, TName> | undefined

type Async<TValues, TName extends DeepKeys<TValues>> = FieldAsyncValidateOrFn<TValues, TName> | undefined

type Validators<TValues, TName extends DeepKeys<TValues>> = FieldValidators<
  TValues,
  TName,
  DeepValue<TValues, TName>,
  Sync<TValues, TName>,
  Sync<TValues, TName>,
  Async<TValues, TName>,
  Sync<TValues, TName>,
  Async<TValues, TName>,
  Sync<TValues, TName>,
  Async<TValues, TName>,
  Sync<TValues, TName>,
  Async<TValues, TName>
>

/** Any form from `useForm` whose values are `TValues`. Use it to pass a form to a component of your own. */
export type FormWithValues<TValues> = Pick<AnyFormApi, "formId" | "handleSubmit"> & { state: { values: TValues } }

export type TanstackFormOptions<TValues, TName extends DeepKeys<TValues>> = FieldOptions & {
  /** What `useForm` returned. */
  form: FormWithValues<TValues>
  /** A field in the form that holds this control's kind of value. */
  name: TName
  validators?: Validators<TValues, TName>
  listeners?: FieldListeners<TValues, TName>
  /** How long async validators wait for typing to stop, in milliseconds. */
  asyncDebounceMs?: number
  defaultValue?: DeepValue<TValues, TName>
}

/** Options for a form whose values aren't known, as inside this package. */
export type AnyTanstackFormOptions = TanstackFormOptions<AnyFormApi["state"]["values"], string>

type NamesThatTakeNull<TValues, TName extends DeepKeys<TValues>> = TName extends unknown
  ? null extends DeepValue<TValues, TName>
    ? TName
    : never
  : never

/** Names of the fields that hold a control's kind of value. A control that can be emptied needs a field that takes null. */
type NamesFor<TValues, TValue> = null extends TValue
  ? NamesThatTakeNull<TValues, DeepKeysOfType<TValues, TValue | undefined>>
  : DeepKeysOfType<TValues, TValue | null | undefined>

/** A Fluent control connected to TanStack Form. It takes the control's own props too. */
export type TanstackFormField<TControlProps extends FieldControl> = <
  TValues,
  TName extends NamesFor<TValues, ControlValue<TControlProps>>
>(
  props: Omit<FieldControlProps<TControlProps>, keyof AnyTanstackFormOptions> & TanstackFormOptions<TValues, TName>
) => ReactNode
