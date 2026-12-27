import { makeStyles, tokens } from "@fluentui/react-components"

export const useControlledFieldStyles = makeStyles({
  // Lines the hint and error up with a checkbox or switch, which Fluent sets in from the field's edge.
  labelBeside: {
    justifyItems: "start",
    "& .fui-Field__validationMessage": {
      paddingInlineStart: `calc(12px + ${tokens.spacingHorizontalM})`
    },
    "& .fui-Field__hint": {
      paddingInlineStart: tokens.spacingHorizontalS
    }
  }
})
