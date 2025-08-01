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
import { Input } from '@/components/ui/input'
//import {  Save} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/custom/button'
// import { toast } from '@/components/ui/use-toast'
import { AppDispatch, RootState, store } from '@/store/store'

import { addRecord, handleChangeState, updateRecord } from '@/features/zoho/zohoSlice'
import { cn } from '@/lib/utils'
import { Loader2, Plus, Save, X } from 'lucide-react'
import { toast } from '@/components/ui/use-toast'
import ChapterList from './chapter-list'
import { Badge } from '@/components/ui/badge'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

const formSchema = z.object({
  Title: z.string().min(1, {
    message: 'Title is required',
  }),
})
interface ChapterRecord {
  Title: string
  ID: string
  Course: { display_value: string; ID: string }
  [key: string]: any
}
interface ChapterFormProps {
  initialData: ChapterRecord[]
  courseId: string
  courseStatus:string
}

const ChapterForm = ({
  initialData,
  courseId,
  courseStatus,
}: ChapterFormProps) => {
  
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  
  const toggleCreating = () => setIsCreating((current) => !current)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate();
  const dispatch = store.dispatch as AppDispatch
  const { CURRENT_USER } = useSelector((state: RootState) => state.zoho)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      Title: '',
    },
  })

  const { isSubmitting, isValid } = form.formState

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    
    setLoading(true)
    const config = {
      appName: CURRENT_USER?.appLinkName,
      formName: 'Add_Course_Chapter',
      formData: {
        data: { ...values, Course: courseId, Is_Published: false, Is_Free:true },
      },
    }
    // const config = {
    //   identifier: 'ADD_CHAPTER_TITLE',
    //   api_name: 'Add_Chapter_Title',
    //   content_type: 'application/json',
    //   http_method: 'POST' as const,
    //   public_key: 'NmCB8ssRNWrsZBw8VpytSxHAz',
    //   payload: {
    //     ...values,courseId
    //   },
    // }
    
    setLoading(false)
    try {
       
          const response = await dispatch(addRecord(config)).unwrap()
      
          if (response?.code === 3000) {
            toast({
              title: 'Chapter created successfully',
            })
            setIsCreating(false);
            form.reset();
            dispatch(handleChangeState({name:"REFRESH", value:Math.random()}))
            
    
            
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
          console.error('❌ Error adding record:', error)
        } finally {
          setLoading(false)
        }
  }
  const onReorder = async (chapters: { id: string; position: number }[]) => {
    if (!chapters?.length) return

    try {
      console.log({ chapters })
      setIsUpdating(true)

      for (const chapter of chapters) {
        const config = {
          appName: CURRENT_USER?.appLinkName,
          reportName: 'All_Course_Chapters',
          id: chapter.id,
          data: { Position: chapter.position },
        }

        const response = await dispatch(updateRecord(config)).unwrap()
        console.log({ response, config })

        if (response?.code !== 3000) {
          toast({
            title: 'Failed to update chapter position',
            description: `ID: ${chapter.id}, Response: ${JSON.stringify(response)}`,
            variant: 'destructive',
          })
        }
      }

      toast({
        title: 'Chapters reordered successfully',
      })
    } catch (error) {
      toast({
        title: 'Error submitting chapters',
        description: String(error),
        variant: 'destructive',
      })
      console.error('❌ Error updating chapters:', error)
    } finally {
      setIsUpdating(false)
    }
  }
  
  const onEdit = (id: string) => {
    console.log({ id });
    navigate(`/teacher-courses/${courseId}/chapters/${id}`)
  }


  useEffect(() => {
    if (!isCreating) {
      form.reset()
    }
  }, [isCreating, form])

  return (
    <div className=' mt-2 rounded-lg border border-border bg-muted/50 px-4 py-2 shadow-sm '>
      {isUpdating && (
        <div className='absolute right-0 top-0 flex h-full w-full items-center justify-center rounded-md bg-slate-500/20'>
          <Loader2 className='h-6 w-6 animate-spin text-sky-700' />
        </div>
      )}
      <div className='flex items-center justify-between'>
        <h2 className='text-sm font-medium text-muted-foreground'>
          Course Chapters{' '}
          {initialData.length > 0 && (
            <Badge
              className='ml-2 rounded-sm  text-primary'
              variant={'secondary'}
            >
              {initialData.length}
            </Badge>
          )}
        </h2>
        {courseStatus !== 'Published' && (
          <Button
            variant={isCreating ? 'outline' : 'ghost'}
            size='sm'
            onClick={toggleCreating}
          >
            {isCreating ? (
              <>
                <X className='mr-2 h-4 w-4' /> Cancel
              </>
            ) : (
              <>
                <Plus className='mr-2 h-4 w-4' /> Add Chapter
              </>
            )}
          </Button>
        )}
      </div>

      {isCreating && (
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className='mt-4 space-y-4'
          >
            <FormField
              control={form.control}
              name='Title'
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      disabled={isSubmitting}
                      placeholder="e.g. 'Introduction to the course'"
                      {...field}
                      className='bg-background'
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className='flex justify-end'>
              <Button
                disabled={isSubmitting || !isValid}
                type='submit'
                size={'sm'}
                className='flex items-center gap-2'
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
      {!isCreating && (
        <div
          className={cn(
            'mt-2 text-sm',
            !initialData.length && 'italic text-slate-500'
          )}
        >
          {!initialData.length && (
            <span className='text-xs italic text-muted-foreground'>
              No chapters yet
            </span>
          )}

          <ChapterList
            onEdit={onEdit}
            onReorder={onReorder}
            items={initialData || []}
            courseStatus={courseStatus}
          />
        </div>
      )}

      {!isCreating && initialData.length > 0 && (
        <>
          <p className='mt-4 text-xs text-muted-foreground'>
            Tip: Drag and drop to reorder the chapters
          </p>
        </>
      )}
    </div>
  )
}

export default ChapterForm
