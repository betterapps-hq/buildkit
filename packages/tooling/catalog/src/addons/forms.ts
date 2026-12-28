import { z } from "zod"

/** The option both UI libraries share. Their form packages and sample forms are named after its values. */
export const formOptions = z.object({
  forms: z.enum(["tanstack-form", "react-hook-form"]).default("tanstack-form").describe("Form library")
})

/** The package of each form library, which the form fields need installed. */
export const formPackages = {
  "tanstack-form": "@tanstack/react-form",
  "react-hook-form": "react-hook-form"
} as const
