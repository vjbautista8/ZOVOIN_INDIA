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
import { Combobox } from '@/components/ui/combobox'

const formSchema = z.object({
  Course_Category: z.union([
    z.string().length(0), // Accepts empty string ""
    z.object({
      display_value: z.string().min(1, 'Category name is required'),
      ID: z.string().min(1, 'Category ID is required'),
    }),
  ]),
})


interface CategoryFormProps {
  initialData: {
    Course_Category: string | { display_value: string; ID: string }
    [key: string]: any
  }
  courseId: string
  options: { label: string; value: string }[]
}


const CategoryForm = ({
  initialData,
  courseId,
  options,
}: CategoryFormProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const toggleEdit = () => setIsEditing((current) => !current)
  const [loading, setLoading] = useState(false)
  const dispatch = store.dispatch as AppDispatch
  const { CURRENT_USER } = useSelector((state: RootState) => state.zoho)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      Course_Category:
        typeof initialData.Course_Category === 'object'
          ? initialData.Course_Category?.display_value
          : '', // fallback to empty string if it's a plain string
    },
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
      data: {
        Course_Category:
          typeof values.Course_Category === 'object'
            ? values.Course_Category.ID
            : values.Course_Category,
      },
    }
    // const config = {
    //   identifier: 'UPDATE_COURSE_TITLE',
    //   api_name: 'update-record-by-id',
    //   content_type: 'application/json',
    //   http_method: 'PUT' as const,
    //   public_key: '0fptYfuZPvSgTNdwe56NJtqCt',
    //   payload: {
    //     args: {
    //       ownerName: CURRENT_USER?.scope,
    //       appName: CURRENT_USER?.appLinkName,
    //       reportName: 'All_Courses',
    //       recordId: courseId,
    //       formData: {
    //         Course_Category:
    //           typeof values.Course_Category === 'object'
    //             ? values.Course_Category.ID
    //             : values.Course_Category,
    //       },
    //     },
    //   },
    // }
    console.log({values})
    try {
      const response = await dispatch(updateRecord(config)).unwrap()

      if (response?.code === 3000) {
        toast({
          title: 'Course Updated',
        })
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
          Course Category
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
                <Pencil className='mr-2 h-4 w-4' /> Edit Category
              </>
            )}
          </Button>
        )}
      </div>

      {!isEditing && (
        <div className='mt-2 max-h-[200px] overflow-auto text-sm font-normal'>
          {initialData.Course_Category &&
          typeof initialData.Course_Category === 'object' &&
          initialData.Course_Category?.display_value ? (
            <span className='font-semibold text-foreground'>
              {initialData.Course_Category?.display_value!}
            </span>
          ) : (
            <span className='text-xs italic text-muted-foreground'>
              No category yet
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
              name='Course_Category'
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Combobox options={options} {...field} />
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

export default CategoryForm
