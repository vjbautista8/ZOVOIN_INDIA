import { Outlet, useNavigate, useParams } from 'react-router-dom'
import {

  IconFile,
  
} from '@tabler/icons-react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Layout } from '@/components/custom/layout'
import Loader from '@/components/loader'
import { getAllRecords, getRecordById } from '@/features/zoho/zohoSlice'
import { AppDispatch, RootState, store } from '@/store/store'
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import ChaptersNav from './components/chapter-nav'
import { CheckCircle2, DownloadIcon, FileText, PlayIcon } from 'lucide-react'
import { Button } from '@/components/custom/button'

// import { Search } from '@/components/search'
// import { Separator } from '@/components/ui/separator'
// import ThemeSwitch from '@/components/theme-switch'
// import { UserNav } from '@/components/user-nav'
// import SidebarNav from './components/sidebar-nav'
/* ---------- helpers ---------- */
const isImage = (name: string) => /\.(png|jpe?g|gif|bmp|webp)$/i.test(name)
const isVideo = (name: string) => /\.(mp4|webm|ogg|mov|m4v)$/i.test(name)
const extractFilename = (url: string) =>
  decodeURIComponent(
    url.split('filepath=')[1]?.split('_').slice(1).join('_') || ''
  )


interface AttachmentRecord {
  Attachment: string
  ID: string
  Course: { display_value: string; ID: string }
}
type CourseDataType = {
  [key: string]: any
}
export default function StartCourseLayout() {
  const navigate = useNavigate();
  const { courseId, chapterId } = useParams<{
    courseId: string
    chapterId: string
  }>()
  const dispatch = store.dispatch as AppDispatch

  const [courseData, setCourseData] = useState<CourseDataType>({})
  const [chapterList, setChapterList] = useState<any>([])
  const [loading, setLoading] = useState(true)
  const [purchased, setIsPurchased] = useState<any>(false)
  const [attachmentList, setAttachmentList] = useState<any>([])
  const [completedChapters, setCompletedChapters] = useState(0)
  const [completedChaptersList, setCompletedChaptersList] = useState<any>([])
  const { CURRENT_USER, USER_DATA, REFRESH,SERVICE_ORIGIN } = useSelector(
    (state: RootState) => state.zoho
  )
  const [preview, setPreview] = useState<AttachmentRecord | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    let isMounted = true // avoid setting state if unmounted
    setLoading(true)

    const fetchAll = async () => {
      try {
        // Await all requests in parallel
        await Promise.all([
          (async () => {
            try {
              const config = {
                appName: CURRENT_USER?.appLinkName,
                reportName: 'All_Courses',
                id: courseId!,
              }
              const resultData = await dispatch(getRecordById(config)).unwrap()
              if (isMounted) setCourseData(resultData?.data || {})
            } catch (error) {
              console.error('Failed to fetch course data:', error)
            }
          })(),
          (async () => {
            try {
              const config = {
                appName: CURRENT_USER?.appLinkName,
                reportName: 'All_Course_Chapters',
                criteria: `Course.ID == ${courseId}`,
                page: 1,
                pageSize: 200,
              }
              const resultData = await dispatch(getAllRecords(config)).unwrap()
              if (resultData?.data && isMounted) {
                const publishedChapters = resultData.data.filter(
                  (chapter: any) => chapter.Status === 'Published'
                )
                setChapterList(publishedChapters)
                console.log('CHAPTERS', publishedChapters)
              }
            } catch (error) {
              console.error('❌ Error fetching data:', error)
            }
          })(),
          (async () => {
            try {
              const config = {
                appName: CURRENT_USER?.appLinkName,
                reportName: 'All_Purchases',
                criteria: `(Course.ID == ${courseId})&&(User.ID == ${USER_DATA?.[0]?.ID})`,
                page: 1,
                pageSize: 200,
              }
              console.log('PURCHASES CONFIG', config)
              const resultData = await dispatch(getAllRecords(config)).unwrap()
              if (resultData?.data && isMounted) {
                setIsPurchased(true)
                console.log('PURCHASES STUDENT', resultData?.data)
              }
            } catch (error) {
              console.error('❌ Error fetching data All_Purchases:', error)
              if (isMounted) setIsPurchased(false)
            }
          })(),
          (async () => {
            try {
              const config = {
                appName: CURRENT_USER?.appLinkName,
                reportName: 'All_Attachments',
                criteria: `Course.ID == ${courseId}`,
                page: 1,
                pageSize: 200,
              }
              const resultData = await dispatch(getAllRecords(config)).unwrap()
              if (resultData?.data && isMounted) {
                console.log('ATTACHMENTS', resultData?.data)
                setAttachmentList(resultData?.data)
              }
            } catch (error) {
              console.error('❌ Error fetching data: All_Attachments', error)
            }
          })(),
          (async () => {
                        try {
                          const config = {
                            appName: CURRENT_USER?.appLinkName,
                            reportName: 'All_User_Progress',
                            criteria: `(Course.ID == ${courseId})&&(User.ID == ${USER_DATA?.[0]?.ID})`,
                            page: 1,
                            pageSize: 200,
                          }
                          console.log('PROGRESS CONFIG LAYOUT', config)
                          const resultData = await dispatch(
                            getAllRecords(config)
                          ).unwrap()
                          if (resultData?.data && isMounted) {
                            setCompletedChaptersList(resultData?.data || [])
                            const completedCount = resultData?.data?.length || 0 // fallback 0
                            const totalChapters = chapterList?.length || 0 // fallback 0
                            const completedPercentage =
                              totalChapters > 0
                                ? Math.round(
                                    (completedCount / totalChapters) * 100
                                  )
                                : 0

                            setCompletedChapters(completedPercentage)
                            console.log('PERCENTAGE RESULT', completedPercentage)

                            console.log(
                              'CHAPTER COMPLETED STUDENT',
                              resultData?.data
                            )
                            console.log(
                              'PROGRESS STUDENT',
                              resultData?.data,
                              USER_DATA?.[0]?.ID,
                              chapterId
                            )
                           
                          }
                        } catch (error) {
                          console.error('❌ Error fetching data All_User_Progress:', error)
                          // if (isMounted) setCompletedChapters(0)
                        }
                      })(),
        ])
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    fetchAll()

    return () => {
      isMounted = false
    }
  }, [courseId, REFRESH])
  useEffect(() => { 
    console.log('CHAPTER LIST UPDATED:', chapterList)
  }, [chapterList])
  useEffect(() => {
    const completedCount = completedChaptersList.length || 0
    const totalChapters = chapterList.length || 0
    const completedPercentage =
      totalChapters > 0 ? Math.round((completedCount / totalChapters) * 100) : 0
    
    setCompletedChapters(completedPercentage)
  }, [chapterList, completedChaptersList, REFRESH])
  
  useEffect(() => {
    if (completedChapters === 100) {
      console.log('GO TO COMPLETE', completedChapters)
      navigate(
        `/student/course-start/${courseId}/chapters/${chapterId}/completed`
      )
    }
  }, [completedChapters])
  
  if (loading) {
          return <Loader />
      }
  
      if(!purchased) {
          return <div>You have not enrolled in this course.</div>
  }
  
  const ChapterNavItems = chapterList
    .filter((chapter: any) => chapter.Status === 'Published')
    .map((chapter: any) => {
      const isCompleted = completedChaptersList?.some(
        (c: any) => c.Chapter?.ID === chapter.ID
      )
      return {
        isCompletedChapter: isCompleted,
        title: chapter.Title,
        icon: isCompleted ? (
          <CheckCircle2 size={15} className='text-green-500' />
        ) : (
          <PlayIcon size={15} />
        ),
        href: `/student/course-start/${courseId}/chapters/${chapter.ID}`,
      }
    })
  return (
    <Layout fixed>
      {/* ===== Top Heading ===== */}
      <Layout.Header className='mb-4 '>
        {/* <Search />
        <div className='ml-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <UserNav />
        </div> */}

        <div className='flex w-full items-center justify-between space-y-0 pt-2'>
          <div>
            <h1 className='text-1xl font-bold tracking-tight md:text-2xl'>
              {courseData?.Course_Title || ''}
            </h1>
            <div className='flex min-w-[500px] items-center gap-2 text-sm text-muted-foreground'>
              <div className='mt-1 text-xs text-muted-foreground'>
                {completedChapters}% completed
              </div>
              <div className='mt-2 h-2 w-full max-w-xs rounded-full bg-muted'>
                <div
                  className='h-2 rounded-full bg-primary'
                  style={{ width: `${completedChapters}%` }}
                />
              </div>
            </div>
          </div>
          <div>
            <Sheet>
              <SheetTrigger asChild>
                <Button size={'sm'} variant={'outline'}>
                  <IconFile size={18} className='mr-2' />
                  Documents
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Course Documents</SheetTitle>
                  <SheetDescription>
                    <div className='mb-3 mt-3 flex flex-col gap-2 overflow-y-auto pr-1 sm:flex'>
                      {attachmentList.length ? (
                        attachmentList.map((att: any) => {
                          const url = `${SERVICE_ORIGIN ? SERVICE_ORIGIN : 'https://zovioncarpenter.zohocreatorportal.com'}${att.Attachment}`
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
                          No attachments
                        </div>
                      )}
                    </div>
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
                                src={`${SERVICE_ORIGIN ? SERVICE_ORIGIN : 'https://zovioncarpenter.zohocreatorportal.com'}${preview.Attachment}`}
                                alt='preview'
                                className='max-h-[60vh] w-full object-contain'
                              />
                            ) : isVideo(preview.Attachment) ? (
                              <video
                                src={`${SERVICE_ORIGIN ? SERVICE_ORIGIN : 'https://zovioncarpenter.zohocreatorportal.com'}${preview.Attachment}`}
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
                              <a
                                href={`${SERVICE_ORIGIN ? SERVICE_ORIGIN : 'https://zovioncarpenter.zohocreatorportal.com'}${preview.Attachment}`}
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
                  </SheetDescription>
                </SheetHeader>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </Layout.Header>

      <Layout.Body className='flex  flex-col'>
        {/* <Separator className='my-4 lg:my-6' /> */}
        <div className='flex  max-w-full flex-1  flex-col space-y-0 md:overflow-hidden lg:flex-row lg:space-x-4'>
          <aside className='top-0 lg:sticky lg:w-2/5'>
            <ChaptersNav items={ChapterNavItems} />
          </aside>
          <div className='mt-0 flex w-full pt-0 md:overflow-y-hidden'>
            <Outlet />
          </div>
        </div>
      </Layout.Body>
    </Layout>
  )
}





// const ChapterNavItems = [
//   {
//     title: 'Profile',
//     icon: <IconUser size={18} />,
//     href: '/settings',
//   },
//   {
//     title: 'Account',
//     icon: <IconTool size={18} />,
//     href: '/settings/account',
//   },
//   {
//     title: 'Appearance',
//     icon: <IconPalette size={18} />,
//     href: '/settings/appearance',
//   },
//   {
//     title: 'Notifications',
//     icon: <IconNotification size={18} />,
//     href: '/settings/notifications',
//   },
//   {
//     title: 'Display',
//     icon: <IconBrowserCheck size={18} />,
//     href: '/settings/display',
//   },
//   {
//     title: 'Error Example',
//     icon: <IconExclamationCircle size={18} />,
//     href: '/settings/error-example',
//   },
// ]
