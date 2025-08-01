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
  Course_Description: z.string().min(1, {
    message: 'Description is required',
  }),
})

interface DescriptionFormProps {
  initialData: {
    Course_Description: string
    [key: string]: any
  }
  courseId: string
}

const DescriptionForm = ({ initialData, courseId }: DescriptionFormProps) => {
  const [isEditing, setIsEditing] = useState(false)
    const toggleEdit = () => setIsEditing((current) => !current)
    const [loading, setLoading] = useState(false)
    const [localDescription, setLocalDescription] = useState(
      initialData.Course_Description || ''
    )
    const dispatch = store.dispatch as AppDispatch
    const { CURRENT_USER } = useSelector(
        (state: RootState) => state.zoho
      )

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { Course_Description:localDescription },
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
        reportName: 'All_Courses',
        id: courseId,
        data: values,
      }
        
    try {
          const response = await dispatch(updateRecord(config)).unwrap()
    
          if (response?.code === 3000) {
            toast({
              title: 'Course Updated',
            })
            await dispatch(
              handleChangeState({ name: 'REFRESH', value: Math.random() })
            )

            setLocalDescription(values.Course_Description)
          } else {
            toast({
              title: 'Something went wrong',
              description: JSON.stringify(response),
              variant: 'destructive',
            })
          }
        } catch (error) {
          toast({
            title: 'Error submitting course',
            description: String(error),
            variant: 'destructive',
          })
          console.error('❌ Error adding record:', error)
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
          Course Description
        </h2>
        {initialData?.Status !== 'Published' && (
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
          {initialData.Course_Description &&
          initialData.Course_Description.trim() !== '' &&
          initialData.Course_Description.trim() !== '<p></p>' ? (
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
              name='Course_Description'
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

export default DescriptionForm
