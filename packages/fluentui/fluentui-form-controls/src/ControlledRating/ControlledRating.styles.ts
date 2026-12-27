import { makeStyles, shorthands } from "@fluentui/react-components"

export const useControlledRatingStyles = makeStyles({
  // Only here to disable the stars, so it takes no space of its own.
  group: {
    ...shorthands.borderStyle("none"),
    margin: 0,
    minInlineSize: 0,
    padding: 0,
    "&:disabled": {
      cursor: "not-allowed",
      opacity: 0.5
    },
    "&:disabled input": {
      cursor: "not-allowed"
    }
  }
})
