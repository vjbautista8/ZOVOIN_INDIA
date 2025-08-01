import { useEffect, useState } from 'react'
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
import { Loader2, Trash2Icon } from 'lucide-react'

import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from '@/components/ui/use-toast'
import { useNavigate } from 'react-router-dom'
import { AppDispatch, RootState, store } from '@/store/store'
import { useSelector } from 'react-redux'
import Banner from '@/components/custom/banner'
import { deleteRecord } from '@/features/zoho/zohoSlice'

const schema = z.object({
  confirmTitle: z.string().min(1, 'Please type the chapter title to confirm.'),
})

type FormData = z.infer<typeof schema>

interface ChapterTitleFormProps {
  initialData: {
    Title: string
    ID: string
    [key: string]: any
  },
  courseId:string
}

export function DeleteChapterDialog({ initialData, courseId }: ChapterTitleFormProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const { CURRENT_USER } = useSelector((state: RootState) => state.zoho)
  const navigate = useNavigate()
  const dispatch = store.dispatch as AppDispatch
  useEffect(() => {
    console.log('DELETE DATA', { initialData })
  }, [])

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const confirmTitle = watch('confirmTitle')
  const isMatch = confirmTitle === initialData.Title

  const onSubmit = async (data: FormData) => {
    if (!isMatch) return
    console.log({ data })

    try {
      setLoading(true)

      // DELETE logic goes here
        console.log('Deleting chapter ID:', initialData.ID)
        const config = {
          appName: CURRENT_USER?.appLinkName,
          reportName: 'All_Course_Chapters',
          criteria: `ID==${initialData.ID}`,
        }

        const response = await dispatch(deleteRecord(config)).unwrap()
        console.log("DELETE CHAPTER RESP",{response})
        

        if (response?.code === 3000) {
          toast({
            title: 'Chapter deleted successfully',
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
          navigate(`/teacher-courses/${courseId}`)
        } else {
          toast({
            title: 'Something went wrong',
            description: JSON.stringify(response),
            variant: 'destructive',
          })
        }
    } catch (error) {
      toast({
        title: 'Error deleting chapter',
        description: String(error),
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
      navigate(`/teacher-courses/${courseId}`)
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
        <Button variant='destructive'>
          <Trash2Icon className='mr-2 h-4 w-4' />
          Delete Chapter
        </Button>
      </DialogTrigger>
      <DialogContent
        className='max-w-[800px]'
        onInteractOutside={(e) => e.preventDefault()}
      >
        {initialData?.Is_Published === 'true' ? (
          <>
            <div className='mt-4'>
              <Banner label='This chapter must be marked as Draft before it can be deleted.' />
            </div>
          </>
        ) : (
          <>
            {' '}
            <form onSubmit={handleSubmit(onSubmit)} className='space-y-6'>
              <DialogHeader className='mb-2'>
                <DialogTitle>Delete Chapter</DialogTitle>
                <DialogDescription className='text-sm text-muted-foreground'>
                  This action cannot be undone. To confirm, type{' '}
                  <span className='font-semibold text-destructive'>
                    {initialData.Title}
                  </span>{' '}
                  below.
                </DialogDescription>
              </DialogHeader>

              <div className='grid gap-1.5'>
                <Label htmlFor='Title'>Confirm Chapter Title</Label>
                <Input
                  id='confirmTitle'
                  placeholder='Type exact chapter title'
                  {...register('confirmTitle')}
                />
                {errors.confirmTitle && (
                  <p className='text-xs italic text-red-500'>
                    *{errors.confirmTitle.message}
                  </p>
                )}
              </div>

              <DialogFooter className='flex w-full items-center justify-between gap-2 pt-2'>
                <DialogClose asChild>
                  <Button
                    type='button'
                    variant='outline'
                    className='border-destructive/50 text-destructive/50 hover:bg-destructive hover:text-white'
                  >
                    Cancel
                  </Button>
                </DialogClose>
                <Button type='submit' disabled={!isMatch || loading}>
                  {loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
                  Delete
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
