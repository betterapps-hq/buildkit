import { makeStyles, tokens } from "@fluentui/react-components"
import { exampleFieldNames } from "./exampleFields.js"

const columns = "@media (min-width: 1100px)"

export const useFormControlsPlaygroundStyles = makeStyles({
  root: {
    display: "grid",
    gap: tokens.spacingVerticalXXL,
    padding: tokens.spacingHorizontalL
  },
  options: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "end",
    gap: tokens.spacingHorizontalXXL
  },
  states: {
    display: "grid",
    columnGap: tokens.spacingHorizontalXXXL,
    rowGap: tokens.spacingVerticalL,
    [columns]: {
      gridTemplateColumns: "repeat(3, minmax(0, 1fr))"
    }
  },
  state: {
    display: "grid",
    alignContent: "start",
    gap: tokens.spacingVerticalL,
    minWidth: 0,
    // Side by side, each field lines up with itself in the other states.
    [columns]: {
      gridRow: `span ${exampleFieldNames.length + 3}`,
      gridTemplateRows: "subgrid"
    }
  },
  field: {
    minWidth: 0,
    // Fluent's pickers are at least 250px wide by default, which is more than a column on some screens.
    "& .fui-Field > *": {
      minWidth: 0,
      maxWidth: "100%"
    }
  },
  actions: {
    display: "flex",
    gap: tokens.spacingHorizontalS
  },
  saved: {
    display: "grid",
    alignContent: "start",
    minWidth: 0,
    overflowWrap: "anywhere"
  }
})
