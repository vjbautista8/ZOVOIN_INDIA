'use client'

import {useRef, useState } from 'react'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useSelector } from 'react-redux'
import { AppDispatch, RootState, store } from '@/store/store'
import { toast } from '@/components/ui/use-toast'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form'
import { Button } from '@/components/custom/button'
import { X, Loader2, Upload, PlusCircleIcon, FileText, Trash2Icon, DownloadIcon } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { addRecord, deleteRecord, handleChangeState, uploadFile } from '@/features/zoho/zohoSlice'
import { Badge } from '@/components/ui/badge'

/* ---------- types ---------- */
const schema = z.object({ Attachment: z.string().optional() })

type FormData = z.infer<typeof schema>

interface AttachmentRecord {
  Attachment: string
  ID: string
  Course: { display_value: string; ID: string }
  
}

interface AttachmentFormProps {
  initialData: AttachmentRecord[]
  courseId: string
  courseStatus: string
}

/* ---------- helpers ---------- */
const isImage = (name: string) => /\.(png|jpe?g|gif|bmp|webp)$/i.test(name)
const isVideo = (name: string) => /\.(mp4|webm|ogg|mov|m4v)$/i.test(name)
const extractFilename = (url: string) =>
  decodeURIComponent(
    url.split('filepath=')[1]?.split('_').slice(1).join('_') || ''
  )

/* ---------- component ---------- */
export default function AttachmentForm({
  initialData,
  courseId,
  courseStatus,
}: AttachmentFormProps) {
  const dispatch = store.dispatch as AppDispatch
  const { CURRENT_USER } = useSelector((s: RootState) => s.zoho)

  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [preview, setPreview] = useState<AttachmentRecord | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { Attachment: '' },
  })

  /* ---------- upload ---------- */
  const handleFileUpload = async (file: File) => {
    if (!file) return

    const maxSizeMB = 50
    if (file.size > maxSizeMB * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: `Please upload a file smaller than ${maxSizeMB}MB.`,
        variant: 'destructive',
      })
      return
    }

    setLoading(true)

    try {
      // Step 1: Create attachment record
      const configCreate = {
        appName: CURRENT_USER?.appLinkName,
        formName: 'Add_Attachment',
        formData: { data: { Course: courseId! } },
      }
      // const configCreate = {
      //   identifier: 'ADD_COURSE_ATTACHMENT',
      //   api_name: 'add_attachment',
      //   content_type: 'application/json',
      //   http_method: 'POST' as const,
      //   public_key: '3zpN8QdpWOaKDhxydp99YKUqA',
      //   payload: { courseId },
      // }

      const response = await dispatch(addRecord(configCreate)).unwrap()
      console.log('ATTACHMENTS', { response })

      const attachmentId = response?.data?.ID;

      if (!attachmentId) throw new Error('Failed to create attachment record.')

      // Step 2: Upload the file to the new record
      const uploadConfig = {
        appName: CURRENT_USER?.appLinkName,
        reportName: 'All_Attachments',
        id: attachmentId,
        fieldName: 'Attachment',
        file,
      }

      const uploadRes = await dispatch(uploadFile(uploadConfig)).unwrap()
      console.log('UPLOAD FILE', { uploadRes })

      if (uploadRes?.result?.data) {
        toast({ title: uploadRes?.result?.data?.message })
        await dispatch(
          handleChangeState({ name: 'REFRESH', value: Math.random() })
        )
        setIsEditing(false)
      } else {
        throw new Error('Upload succeeded but attachment path not returned.')
      }
    } catch (error) {
      toast({
        title: 'Upload failed',
        description: String(error),
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleRemove = async () => {
   try {
         setLoading(true)
   
         // DELETE logic goes here
           console.log('Deleting attachment ID:', preview?.ID)
           const config = {
             appName: CURRENT_USER?.appLinkName,
             reportName: 'All_Attachments',
             criteria: `ID==${preview?.ID}`,
           }
   
           const response = await dispatch(deleteRecord(config)).unwrap()
           console.log("DELETE ATTACH RESP",{response})
           
   
           if (response?.code === 3000) {
             toast({
               title: 'Attachment deleted successfully',
               
             })
             setDialogOpen(false)
   
             
           } else {
             toast({
               title: 'Something went wrong',
               description: JSON.stringify(response),
               variant: 'destructive',
             })
           }
       } catch (error) {
         toast({
           title: 'Error deleting attachment',
           description: String(error),
           variant: 'destructive',
         })
       } finally {
     setLoading(false)
     dispatch(handleChangeState({ name:"REFRESH", value: Math.random()}))
     
         
       }
  }

  /* ---------- render ---------- */
  return (
    <div className='mt-2 rounded-lg border border-border bg-muted/50 px-4 py-2 shadow-sm'>
      {loading && (
        <div className='absolute right-0 top-0 flex h-full w-full items-center justify-center rounded-md'>
          <Loader2 className='h-6 w-6 animate-spin text-sky-700' />
        </div>
      )}
      <div className='flex items-center justify-between'>
        <h2 className='text-sm font-medium text-muted-foreground'>
          Course Attachments{' '}
          {initialData.length > 0 && (
            <Badge
              className='ml-2 rounded-sm text-primary  '
              variant={'secondary'}
            >
              {initialData.length}
            </Badge>
          )}
        </h2>
        {courseStatus !== 'Published' && (
          <Button
            variant={isEditing ? 'outline' : 'ghost'}
            size='sm'
            onClick={() => setIsEditing((v) => !v)}
          >
            {isEditing ? (
              <>
                <X className='mr-2 h-4 w-4' />
                Cancel
              </>
            ) : (
              <>
                <PlusCircleIcon className='mr-2 h-4 w-4' />
                Add File
              </>
            )}
          </Button>
        )}
      </div>

      {/* list */}
      {!isEditing && (
        <div className='mb-3 mt-3 flex flex-col gap-2 overflow-y-auto pr-1 sm:flex'>
          {initialData.length ? (
            initialData.map((att) => {
              const url = `https://creator.zoho.com${att.Attachment}`
              const filename = extractFilename(att.Attachment)
              const img = isImage(filename)
              const vid = isVideo(filename)

              return (
                <button
                  key={att.ID}
                  onClick={() => {
                    setPreview(att)
                    setDialogOpen(true)
                  }}
                  className={`col-span-2 flex w-full items-center gap-2 rounded-md border bg-muted px-2 py-2 text-left text-xs hover:bg-slate-200/50 sm:col-span-1 ${vid ? 'sm:col-span-2' : ''}`}
                >
                  {img ? (
                    <img
                      src={url}
                      alt={filename}
                      className='h-12 w-16 rounded object-cover'
                    />
                  ) : vid ? (
                    <video
                      src={url}
                      className='h-12 w-16 rounded object-cover'
                      muted
                    />
                  ) : (
                    <FileText className='h-8 w-8 text-primary' />
                  )}
                  <span className='truncate'>{filename}</span>
                </button>
              )
            })
          ) : (
            <div className='col-span-2 text-xs italic text-muted-foreground'>
              No attachments yet
            </div>
          )}
        </div>
      )}

      {/* upload */}
      {isEditing && (
        <Form {...form}>
          <form onSubmit={(e) => e.preventDefault()} className='mt-4 space-y-4'>
            <FormField
              control={form.control}
              name='Attachment'
              render={() => (
                <FormItem>
                  <FormControl>
                    <div className='flex items-center gap-4'>
                      <Button
                        type='button'
                        onClick={() => fileInputRef.current?.click()}
                        size='sm'
                      >
                        {loading ? (
                          <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                        ) : (
                          <Upload className='mr-2 h-4 w-4' />
                        )}{' '}
                        {loading ? 'Uploading…' : 'Choose File'}
                      </Button>
                      <Input
                        type='file'
                        className='hidden'
                        ref={fileInputRef}
                        onChange={(e) =>
                          e.target.files?.[0] &&
                          handleFileUpload(e.target.files[0])
                        }
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <p className='text-xs text-muted-foreground'>
              Any file up to 50 MB.
            </p>
          </form>
        </Form>
      )}

      {/* preview dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className='w-full max-w-[900px]'>
          {preview && (
            <>
              <DialogHeader>
                <DialogTitle className='line-clamp-3 truncate text-sm'>
                  {extractFilename(preview.Attachment)}
                </DialogTitle>
              </DialogHeader>

              {isImage(preview.Attachment) ? (
                <img
                  src={`https://creator.zoho.com${preview.Attachment}`}
                  alt='preview'
                  className='max-h-[60vh] w-full object-contain'
                />
              ) : isVideo(preview.Attachment) ? (
                <video
                  src={`https://creator.zoho.com${preview.Attachment}`}
                  controls
                  className='max-h-[60vh] w-full rounded bg-black'
                />
              ) : (
                <div className='flex items-center gap-2 text-sm'>
                  <FileText className='h-4 w-4 text-primary' />
                  Preview not available
                </div>
              )}

              <div className='flex items-center justify-center gap-40'>
                {courseStatus !== 'Published' && (
                  <Button
                    disabled={loading}
                    onClick={handleRemove}
                    variant={'destructive'}
                    className='mt-4 block w-full rounded-md bg-destructive py-2 text-center text-sm font-medium text-primary-foreground hover:opacity-90'
                  >
                    <div className='flex w-auto items-center justify-center'>
                      {loading && (
                        <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                      )}
                      <Trash2Icon className='mr-2 h-4 w-4' />
                      Remove
                    </div>
                  </Button>
                )}
                <a
                  
                  href={`https://creator.zoho.com${preview.Attachment}`}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='mt-4 block w-full rounded-md bg-primary py-2 text-center text-sm font-medium text-primary-foreground hover:opacity-90'
                >
                  <div className='flex w-auto items-center justify-center'>
                    <DownloadIcon className='mr-2 h-4 w-4' />
                    Download
                  </div>
                </a>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
