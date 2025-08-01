import { z } from 'zod'

// We're keeping a simple non-relational schema here.
// IRL, you will have a schema for your data models.
export const taskSchema = z.object({
  ID: z.string(),
  Course_Title: z.string(),
  Status: z.string(),
  Course_Category: z.union([
    z.string(),
    z.object({
      display_value: z.string(),
      ID: z.string(),
    }),
  ]),
  Course_Image: z.string(),
  Course_Price: z.string(),
})

export type Task = z.infer<typeof taskSchema>
