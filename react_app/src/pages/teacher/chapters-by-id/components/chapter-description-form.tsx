'use client'

import * as z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import {
  Form,
  FormControl,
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
// import { Textarea } from '@/components/ui/textarea'
import RichTextEditor from '@/components/rich-text-editor'



const formSchema = z.object({
  Description: z.string().min(1, {
    message: 'Description is required',
  }),
})

interface ChapterDescriptionProps {
  initialData: {
    Description: string
    [key: string]: any
  }
  chapterId: string
}

const ChapterDescription = ({
  initialData,
  chapterId,
}: ChapterDescriptionProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const toggleEdit = () => setIsEditing((current) => !current)
  const [loading, setLoading] = useState(false)
  const [localDescription, setLocalDescription] = useState(
    initialData.Description || ''
  )
  const dispatch = store.dispatch as AppDispatch
  const { CURRENT_USER } = useSelector((state: RootState) => state.zoho)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { Description: localDescription },
  })

  const { isSubmitting, isValid } = form.formState

  // ✅ Reset the form when entering edit mode with latest initial data
  useEffect(() => {
    if (isEditing) {
      form.reset(initialData)
    }
  }, [isEditing, initialData, form])

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setLoading(true)
    const config = {
      appName: CURRENT_USER?.appLinkName,
      reportName: 'All_Course_Chapters',
      id: chapterId,
      data: values,
    }
    // const config = {
    //   identifier: 'UPDATE_COURSE_DESCRIPTION',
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
    //       formData: values,
    //     },
    //   },
    // }
    try {
      const response = await dispatch(updateRecord(config)).unwrap()

      if (response?.code === 3000) {
        toast({
          title: 'Chapter Updated',
        })
        await dispatch(
          handleChangeState({ name: 'REFRESH', value: Math.random() })
        )

        setLocalDescription(values.Description)
      } else {
        toast({
          title: 'Something went wrong',
          description: JSON.stringify(response),
          variant: 'destructive',
        })
      }
    } catch (error) {
      toast({
        title: 'Error submitting chapter',
        description: String(error),
        variant: 'destructive',
      })
      console.error('❌ Error adding chapter:', error)
    } finally {
      setIsEditing(false)
      setLoading(false)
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
          Chapter Description
        </h2>
        {initialData?.Is_Published !== 'true' && (
          <Button
            variant={isEditing ? 'outline' : 'ghost'}
            size='sm'
            onClick={toggleEdit}
          >
            {isEditing ? (
              <>
                <X className='mr-2 h-4 w-4' /> Cancel
              </>
            ) : (
              <>
                <Pencil className='mr-2 h-4 w-4' /> Edit Description
              </>
            )}
          </Button>
        )}
      </div>

      {!isEditing && (
        <div>
          {initialData.Description &&
          initialData.Description.trim() !== '' &&
          initialData.Description.trim() !== '<p></p>' ? (
            <RichTextEditor
              onChange={() => {}}
              content={localDescription}
              canEdit={false}
            />
          ) : (
            <span className='text-xs italic text-muted-foreground'>
              No description yet
            </span>
          )}
        </div>
      )}

      {isEditing && (
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className='mt-4 space-y-4'
          >
            <FormField
              control={form.control}
              name='Description'
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <RichTextEditor
                      onChange={field.onChange}
                      content={field.value}
                      canEdit={true}
                    />
                    {/* <Textarea
                      autoFocus
                      disabled={isSubmitting}
                      placeholder="e.g. 'This course is about...'"
                      {...field}
                      className='max-h-[500px] min-h-[120px] w-full resize-y rounded-md border bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50'
                    /> */}
                    {/* <Input
                      autoFocus
                      disabled={isSubmitting}
                      placeholder="e.g. 'Advanced Web Development'"
                      {...field}
                      className='bg-background'
                    /> */}
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className='flex justify-end'>
              <Button
                type='submit'
                disabled={isSubmitting || !isValid}
                className='flex items-center gap-2'
                size={'sm'}
              >
                {loading ? (
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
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

export default ChapterDescription
