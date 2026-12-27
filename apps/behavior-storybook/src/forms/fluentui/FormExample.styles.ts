import { makeStyles, tokens } from "@fluentui/react-components"

export const useFormExampleStyles = makeStyles({
  layout: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
    gap: tokens.spacingHorizontalXXL,
    padding: tokens.spacingHorizontalL
  },
  form: {
    display: "grid",
    alignContent: "start",
    gap: tokens.spacingVerticalL,
    // Fields fill the column rather than the control's own width.
    "& .fui-Field > *": {
      minWidth: 0
    }
  },
  actions: {
    display: "flex",
    gap: tokens.spacingHorizontalS
  },
  settings: {
    display: "grid",
    alignContent: "start",
    justifyItems: "start",
    minWidth: 0,
    margin: 0,
    padding: 0,
    border: "none"
  }
})
