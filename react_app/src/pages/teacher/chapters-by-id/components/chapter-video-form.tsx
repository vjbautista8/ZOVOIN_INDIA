'use client'

import prettyBytes from 'pretty-bytes'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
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
import { X, Loader2, Upload, PlusCircleIcon } from 'lucide-react'

import { handleChangeState, updateRecord, uploadFile } from '@/features/zoho/zohoSlice'
import clsx from 'clsx'
// import MuxPlayer from '@mux/mux-player-react'
// import MuxUploader from '@mux/mux-uploader-react'
// import Mux from '@mux/mux-node'



const schema = z.object({
  Video: z.string().min(1, { message: 'Video is required' }),
})

type FormData = z.infer<typeof schema>

interface ChapterVideoFormProps {
  initialData: {
    Video: string
    [key: string]: any
  }
  chapterId: string
}

export default function ChapterVideoForm({
  initialData,
  chapterId,
}: ChapterVideoFormProps) {
  const dispatch = store.dispatch as AppDispatch
  const { CURRENT_USER, SYSTEM_VARIABLES } = useSelector((state: RootState) => state.zoho)

  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [previewURL, setPreviewURL] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [videoDuration, setVideoDuration] = useState<number | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: initialData,
  })

  useEffect(() => {
    if (isEditing) form.reset(initialData)
  }, [isEditing, initialData, form])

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

    setPreviewURL(URL.createObjectURL(file))
    setSelectedFile(file)
    setVideoDuration(null)

    const videoEl = document.createElement('video')
    videoEl.preload = 'metadata'
    videoEl.src = URL.createObjectURL(file)
    videoEl.onloadedmetadata = () => {
      setVideoDuration(videoEl.duration)
    }
    }
    
    const uploadSelectedFile = async () => {
      if (!selectedFile || !CURRENT_USER) return

      setLoading(true)
      setUploadProgress(0)

      const config = {
        appName: CURRENT_USER.appLinkName,
        reportName: 'All_Course_Chapters',
        id: chapterId,
        fieldName: 'Video',
        file: selectedFile,
        onUploadProgress: (e: ProgressEvent) => {
          const percent = Math.round((e.loaded / e.total) * 100)
          setUploadProgress(percent)
        },
      }

      try {
        const response = await dispatch(uploadFile(config))
        if (response) {
          toast({ title: 'Video uploaded successfully!' })
          setIsEditing(false)
          setPreviewURL(null)
          setSelectedFile(null)
          setUploadProgress(null)
          await dispatch(
            handleChangeState({ name: 'REFRESH', value: Math.random() })
          )

          const configAdd = {
            appName: CURRENT_USER?.appLinkName,
            reportName: 'All_Course_Chapters',
            id: chapterId,
            data: { Title : initialData.Title},
          }
          const responseAdd = await dispatch(updateRecord(configAdd)).unwrap()
          console.log('Update response :', responseAdd)
        } else {
          throw new Error('Upload failed')
        }
      } catch (error) {
        toast({
          title: 'Upload failed',
          description: String(error),
          variant: 'destructive',
        })
      } finally {
        setLoading(false)
        setUploadProgress(null)
      }
    }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragActive(false)
    if (e.dataTransfer.files?.length) {
      const file = e.dataTransfer.files[0]
      if (file.type.startsWith('video/')) {
        handleFileUpload(file)
      } else {
        toast({
          title: 'Invalid file',
          description: 'Only video files are allowed.',
          variant: 'destructive',
        })
      }
    }
  }

  useEffect(() => { 
    console.log("SYSTEM_VARIABLES CHAPTER FORM", SYSTEM_VARIABLES)
  },[])

  return (
    <div className='mt-2  rounded-lg border border-border bg-muted/50 px-4 py-2 shadow-sm'>
      {loading && (
        <div className='absolute right-0 top-0 flex h-full w-full items-center justify-center rounded-md'>
          <Loader2 className='h-6 w-6 animate-spin text-sky-700' />
        </div>
      )}
      <div className='flex items-center justify-between'>
        <h2 className='text-sm font-medium text-muted-foreground'>Chapter</h2>
        {initialData?.Is_Published !== 'true' && (
          <Button
            variant={isEditing ? 'outline' : 'ghost'}
            size='sm'
            onClick={() => {
              setIsEditing(!isEditing)
              setPreviewURL(null)
            }}
          >
            {isEditing ? (
              <>
                <X className='mr-2 h-4 w-4' /> Cancel
              </>
            ) : (
              <>
                <PlusCircleIcon className='mr-2 h-4 w-4' /> Edit Video
              </>
            )}
          </Button>
        )}
      </div>

      {!isEditing && (
        <div className='mb-2 mt-3'>
          {initialData?.Video ? (
            <div className='relative aspect-[16/9] w-full overflow-hidden rounded-md border bg-muted'>
              <video
                src={`https://creator.zoho.com${initialData?.Video}`}
                controls
                controlsList='nodownload'
                className='h-full w-full object-cover'
              />
            </div>
          ) : (
            <>
              <div className='flex h-32 items-center justify-center rounded-md border border-dashed bg-muted text-sm text-muted-foreground'>
                Please upload a video for this chapter.
              </div>
              {/* <div className='relative mt-2 aspect-video'>
                
                <MuxPlayer
                  playbackId={'d01VQVzgz6v5Ofjjlzhg8bwQkDI2VDElTpd61NboBJgw'}
                  autoPlay={false}
                  className='h-32'
                />
              </div> */}
            </>
          )}
          <div className='mt-4 text-xs text-muted-foreground'>
            Tip: 16:9 aspect ratio looks best. Max size: 50MB.
          </div>
        </div>
      )}

      {isEditing && (
        <Form {...form}>
          <form
            onSubmit={(e) => e.preventDefault()}
            className='mb-2 mt-4 space-y-4'
          >
            <FormField
              control={form.control}
              name='Video'
              render={() => (
                <FormItem>
                  <FormControl>
                    {!loading && (
                      <div
                        onDrop={handleDrop}
                        onDragOver={(e) => {
                          e.preventDefault()
                          setDragActive(true)
                        }}
                        onDragLeave={() => setDragActive(false)}
                        className={clsx(
                          'relative flex h-48 w-full items-center justify-center rounded-md border-2 border-dashed transition-colors',
                          dragActive
                            ? 'border-primary bg-muted/30'
                            : 'border-border bg-muted'
                        )}
                      >
                        <input
                          type='file'
                          accept='video/*'
                          ref={fileInputRef}
                          className='hidden'
                          onChange={(e) =>
                            e.target.files?.[0] &&
                            handleFileUpload(e.target.files[0])
                          }
                        />
                       
                        
                        <div className='text-center text-sm text-muted-foreground'>
                          Drag & drop a video here or{' '}
                          <button
                            type='button'
                            className='text-primary underline'
                            onClick={() => fileInputRef.current?.click()}
                          >
                            browse
                          </button>
                        </div>
                      </div>
                    )}
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {previewURL && (
              <div className='rounded-md border bg-background p-2'>
                <video
                  src={previewURL}
                  controls
                  controlsList='nodownload'
                  className='aspect-[16/9] w-full rounded-md'
                />
                <div className='mt-2 flex items-center justify-between text-xs text-muted-foreground'>
                  <span>
                    {selectedFile && prettyBytes(selectedFile.size)}{' '}
                    {videoDuration && `• ${Math.round(videoDuration)} sec`}
                  </span>
                  <Button
                    type='button'
                    size='sm'
                    disabled={loading}
                    onClick={uploadSelectedFile}
                  >
                    {loading ? (
                      <>
                        <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className='mr-2 h-4 w-4' />
                        Upload
                      </>
                    )}
                  </Button>
                </div>

                {uploadProgress !== null && (
                  <div className='mt-2 h-2 w-full overflow-hidden rounded-full bg-muted'>
                    <div
                      className='h-full bg-primary transition-all'
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                )}
              </div>
            )}
          </form>
        </Form>
      )}
    </div>
  )
}
