import { useState } from 'react'
import { Button } from '@/components/custom/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PlusCircle, Loader2 } from 'lucide-react'

import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from '@/components/ui/use-toast'
import { useNavigate } from 'react-router-dom'
import { AppDispatch, RootState, store } from '@/store/store'
import { addRecord } from '@/features/zoho/zohoSlice'
import { useSelector } from 'react-redux'

const schema = z.object({
  Course_Title: z
    .string()
    .min(1, 'Course title is required')
    .max(70, 'Course title must be at most 70 characters'),
})

type FormData = z.infer<typeof schema>

export function AddCourseDialog() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const { CURRENT_USER } = useSelector((state: RootState) => state.zoho)
  const navigate = useNavigate()
  const dispatch = store.dispatch as AppDispatch
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    const config = {
      appName: CURRENT_USER?.appLinkName,
      formName: 'Add_Course',
      formData: { data: { ...data, Status: 'Draft' } },
    }
    // const config = {
    //   identifier: 'ADD_COURSE_TITLE',
    //   api_name: 'add-course-title',
    //   content_type: 'application/json',
    //   http_method: 'POST' as const,
    //   public_key: 'DCGdbFmb88GUGObK8JtP638kv',
    //   payload: data,
    // }

    try {
      const response = await dispatch(addRecord(config)).unwrap()


      if (response?.code === 3000) {
        toast({
          title: 'Course created Successfully',
          // description: (
          //   <pre className='mt-2 w-[340px] rounded-md bg-slate-950 p-4'>
          //     <code className='text-white'>
          //       {JSON.stringify(response, null, 2)}
          //     </code>
          //   </pre>
          // ),
        })

        setOpen(false)
        reset()
        navigate(`/teacher-courses/${response?.data?.ID}`)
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
      setLoading(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen)
        if (!isOpen) reset()
      }}
    >
      <DialogTrigger asChild>
        <Button size='sm'>
          <PlusCircle className='mr-2 h-4 w-4' />
          Add New Course
        </Button>
      </DialogTrigger>
      <DialogContent
        className='sm:max-w-md'
        onInteractOutside={(e) => e.preventDefault()}
      >
        <form onSubmit={handleSubmit(onSubmit)} className='space-y-6'>
          <DialogHeader className='mb-2'>
            <DialogTitle>Name your course</DialogTitle>
            <DialogDescription className='text-xs'>
              What would you like to name your course? Don&apos;t worry, you can
              change this later.
            </DialogDescription>
          </DialogHeader>

          <div className='grid gap-1.5'>
            <Label htmlFor='Course_Title'>Course Title</Label>
            <Input id='Course_Title' {...register('Course_Title')} />
            {errors.Course_Title && (
              <p className='text-xs italic text-red-500'>
                *{errors.Course_Title.message}
              </p>
            )}
          </div>

          <DialogFooter className='flex w-full items-center justify-between gap-2 pt-2'>
            <DialogClose asChild>
              <Button type='button' variant='outline' className='text-destructive/50 border-destructive/50 hover:bg-destructive hover:text-white'>
                Cancel
              </Button>
            </DialogClose>
            <Button type='submit' disabled={loading}>
              {loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
              Continue
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
