'use client'

import * as z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form'

import { Loader2, Pencil, Save, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/custom/button'
import { toast } from '@/components/ui/use-toast'
import { AppDispatch, RootState, store } from '@/store/store'
import { useSelector } from 'react-redux'
import { handleChangeState, updateRecord } from '@/features/zoho/zohoSlice'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'

/* ---------- Zod schema (boolean) ---------- */
const formSchema = z.object({
  Is_Free: z.boolean(),
})

/* ---------- Props ---------- */
interface ChapterAccessFormProps {
  initialData: {
    Is_Free: string // "true" | "false"
    Is_Published?: string
    [key: string]: any
  }
  chapterId: string
}

const ChapterAccessForm = ({
  initialData,
  chapterId,
}: ChapterAccessFormProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)

  const dispatch = store.dispatch as AppDispatch
  const { CURRENT_USER } = useSelector((state: RootState) => state.zoho)

  /* ---------- Form ---------- */
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { Is_Free: initialData.Is_Free === 'true' },
  })

  useEffect(() => {
    if (isEditing) {
      form.reset({ Is_Free: initialData.Is_Free === 'true' })
    }
  }, [isEditing, initialData, form])

  /* ---------- Submit ---------- */
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setLoading(true)
    const config = {
      appName: CURRENT_USER?.appLinkName,
      reportName: 'All_Course_Chapters',
      id: chapterId,
      data: { Is_Free: values.Is_Free ? 'true' : 'false' },
    }
    // const config = {
    //   identifier: 'UPDATE_CHAPTER_ACCESS',
    //   api_name: 'update-record-by-id',
    //   content_type: 'application/json',
    //   http_method: 'PUT' as const,
    //   public_key: '0fptYfuZPvSgTNdwe56NJtqCt',
    //   payload: {
    //     args: {
    //       ownerName: CURRENT_USER?.scope,
    //       appName: CURRENT_USER?.appLinkName,
    //       reportName: 'All_Course_Chapters',
    //       recordId: chapterId,
    //       /* convert boolean back to string for Zoho */
    //       formData: { Is_Free: values.Is_Free ? 'true' : 'false' },
    //     },
    //   },
    // }

    try {
      const response = await dispatch(updateRecord(config)).unwrap()
      if (response?.code === 3000) {
        toast({ title: 'Chapter updated' })
        await dispatch(
          handleChangeState({ name: 'REFRESH', value: Math.random() })
        )
      } else {
        toast({
          title: 'Something went wrong',
          description: JSON.stringify(response),
          variant: 'destructive',
        })
      }
    } catch (error) {
      toast({
        title: 'Error updating chapter',
        description: String(error),
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
      setIsEditing(false)
    }
  }

  return (
    <div className='mt-2 rounded-lg border border-border bg-muted/50 px-4 py-2 shadow-sm'>
      {loading && (
              <div className='absolute right-0 top-0 flex h-full w-full items-center justify-center rounded-md'>
                <Loader2 className='h-6 w-6 animate-spin text-sky-700' />
              </div>
            )}
      <div className='flex items-center justify-between'>
        <h2 className='text-sm font-medium text-muted-foreground'>
          Chapter Access
        </h2>

        {initialData?.Is_Published !== 'true' && (
          <Button
            variant={isEditing ? 'outline' : 'ghost'}
            size='sm'
            onClick={() => setIsEditing((prev) => !prev)}
          >
            {isEditing ? (
              <>
                <X className='mr-2 h-4 w-4' /> Cancel
              </>
            ) : (
              <>
                <Pencil className='mr-2 h-4 w-4' /> Edit Access
              </>
            )}
          </Button>
        )}
      </div>

      {/* ---------- View mode ---------- */}
      {!isEditing && (
        <p
          className={cn(
            'mt-2 text-sm',
            initialData.Is_Free !== 'true' && 'italic text-slate-500'
          )}
        >
          {initialData.Is_Free === 'true'
            ? 'This chapter is free for preview.'
            : 'This chapter is not free.'}
        </p>
      )}

      {/* ---------- Edit mode ---------- */}
      {isEditing && (
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className='mt-4 space-y-4'
          >
            <FormField
              control={form.control}
              name='Is_Free'
              render={({ field }) => (
                <FormItem>
                  <div className='flex items-center space-x-2'>
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={(checked) =>
                          field.onChange(Boolean(checked))
                        }
                      />
                    </FormControl>
                    <FormDescription className='text-sm'>
                      Check this box if you want to make this chapter free to
                      preview.
                    </FormDescription>
                  </div>

                  <FormMessage />
                </FormItem>
              )}
            />

            <div className='flex justify-end'>
              <Button
                type='submit'
                disabled={loading || !form.formState.isValid}
                size='sm'
                className='flex items-center gap-2'
              >
                {loading ? (
                  <Loader2 className='h-4 w-4 animate-spin' />
                ) : (
                  <Save className='h-4 w-4' />
                )}
                {loading ? 'Saving' : 'Save'}
              </Button>
            </div>
          </form>
        </Form>
      )}
    </div>
  )
}

export default ChapterAccessForm
