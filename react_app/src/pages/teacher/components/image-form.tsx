'use client'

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
import { Pencil, X, Loader2, Upload } from 'lucide-react'

import { handleChangeState, uploadFile } from '@/features/zoho/zohoSlice'
import prettyBytes from 'pretty-bytes'
import clsx from 'clsx'

const schema = z.object({
  Course_Image: z.string().min(1, { message: 'Image is required' }),
})

type FormData = z.infer<typeof schema>

interface ImageFormProps {
  initialData: {
    Course_Image: string
    [key: string]: any
  }
  courseId: string
}

export default function ImageForm({ initialData, courseId }: ImageFormProps) {
  const dispatch = store.dispatch as AppDispatch
  const { CURRENT_USER } = useSelector((state: RootState) => state.zoho)

  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [previewURL, setPreviewURL] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: initialData,
  })

  useEffect(() => {
    if (isEditing) {
      form.reset(initialData)
      setPreviewURL(null)
      setSelectedFile(null)
    }
  }, [isEditing, initialData, form])

  const handleFileUpload = async () => {
    if (!selectedFile) return

    setLoading(true)

    const config = {
      appName: CURRENT_USER?.appLinkName,
      reportName: 'All_Courses',
      id: courseId,
      fieldName: 'Course_Image',
      file: selectedFile,
    }

    try {
      const response = await dispatch(uploadFile(config))
      if (response) {
        toast({ title: 'Image uploaded successfully!' })
        setIsEditing(false)
        setPreviewURL(null)
        await dispatch(
          handleChangeState({ name: 'REFRESH', value: Math.random() })
        )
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
    }
  }

  const handleFileSelect = (file: File) => {
    const maxSizeMB = 10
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
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragActive(false)
    const file = e.dataTransfer.files?.[0]
    if (file && file.type.startsWith('image/')) {
      handleFileSelect(file)
    } else {
      toast({
        title: 'Invalid file',
        description: 'Only image files are allowed.',
        variant: 'destructive',
      })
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
          Course Image
        </h2>
        {initialData?.Status !== 'Published' && (
          <Button
            variant={isEditing ? 'outline' : 'ghost'}
            size='sm'
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? (
              <>
                <X className='mr-2 h-4 w-4' /> Cancel
              </>
            ) : (
              <>
                <Pencil className='mr-2 h-4 w-4' /> Edit Image
              </>
            )}
          </Button>
        )}
      </div>

      {!isEditing && (
        <div className='mt-3'>
          {initialData.Course_Image ? (
            <div className='relative aspect-[16/9] w-full overflow-hidden rounded-md border bg-muted'>
              <img
                src={`https://creator.zoho.com${initialData.Course_Image}`}
                alt='Course Banner'
                className='h-full w-full object-cover transition-transform duration-300 hover:scale-105'
                loading='lazy'
              />
            </div>
          ) : (
            <div className='flex h-32 items-center justify-center rounded-md border border-dashed bg-muted text-sm text-muted-foreground'>
              No image yet
            </div>
          )}
          <div className='mt-4 text-xs text-muted-foreground'>
            Tip: 16:9 aspect ratio looks best.
          </div>
        </div>
      )}

      {isEditing && (
        <Form {...form}>
          <form onSubmit={(e) => e.preventDefault()} className='mt-4 space-y-4'>
            <FormField
              control={form.control}
              name='Course_Image'
              render={() => (
                <FormItem>
                  <FormControl>
                    <div
                      onDrop={handleDrop}
                      onDragOver={(e) => {
                        e.preventDefault()
                        setDragActive(true)
                      }}
                      onDragLeave={() => setDragActive(false)}
                      className={clsx(
                        'relative flex h-40 w-full items-center justify-center rounded-md border-2 border-dashed transition-colors',
                        dragActive
                          ? 'border-primary bg-muted/30'
                          : 'border-border bg-muted'
                      )}
                    >
                      <input
                        type='file'
                        accept='image/*'
                        ref={fileInputRef}
                        className='hidden'
                        onChange={(e) =>
                          e.target.files?.[0] &&
                          handleFileSelect(e.target.files[0])
                        }
                      />
                      <div className='text-center text-sm text-muted-foreground'>
                        Drag & drop an image here or{' '}
                        <button
                          type='button'
                          className='text-primary underline'
                          onClick={() => fileInputRef.current?.click()}
                        >
                          browse
                        </button>
                      </div>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {previewURL && selectedFile && (
              <div className='rounded-md border bg-background p-2'>
                <img
                  src={previewURL}
                  alt='Preview'
                  className='aspect-[16/9] w-full rounded-md object-cover'
                />
                <div className='mt-2 flex items-center justify-between text-xs text-muted-foreground'>
                  <span>{prettyBytes(selectedFile.size)}</span>
                  <Button
                    type='button'
                    size='sm'
                    disabled={loading}
                    onClick={handleFileUpload}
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
              </div>
            )}

            <div className='mt-4 text-xs text-muted-foreground'>
              Tip: Upload an image (Max size: 10MB). Recommended ratio: 16:9.
            </div>
          </form>
        </Form>
      )}
    </div>
  )
}
