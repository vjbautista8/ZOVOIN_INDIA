import { Layout } from '@/components/custom/layout'
import Loader from '@/components/loader'
import { Separator } from '@/components/ui/separator'
import MuxPlayer from '@mux/mux-player-react'
import {
  ArrowRight,
  BookOpenCheckIcon,
  CreditCard,
  Loader2,
  LockIcon,
  PlayIcon,
  SparklesIcon,
  TagIcon,
  XIcon,
} from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom'
import { addRecord, getAllRecords, getRecordById, handleChangeState } from '@/features/zoho/zohoSlice'
import { AppDispatch, RootState, store } from '@/store/store'
import { toast } from '@/components/ui/use-toast'
import useIsCollapsed from '@/hooks/use-is-collapsed'
// import PaymentPage from '../components/PaymentPage'

function CourseLandingPage() {
  const navigate = useNavigate()
  const [openPayment, setOpenPayment] = useState<any>(false)
  
  const { courseId } = useParams<{ courseId: string }>()
  const [result, setResult] = useState<any>({})
  const [categories,setCategories] = useState<any>([])
  const [chapterList, setChapterList] = useState<any>([])
  const [attachmentList,setAttachmentList] = useState<any>([])
  const [activeVideo, setActiveVideo] = useState<string | null>(null)
  const [loading, setIsLoading] = useState<any>(true)
  const [purchased, setIsPurchased] = useState<any>(false);
  const [, setIsCollapsed] = useIsCollapsed()
    

  const { CURRENT_USER, USER_DATA, REFRESH, SERVICE_ORIGIN } = useSelector(
    (state: RootState) => state.zoho
    )
    const categoryColors = [
      'bg-red-100',
      'bg-orange-100',
      'bg-amber-100',
      'bg-yellow-100',
      'bg-lime-100',
      'bg-green-100',
      'bg-teal-100',
      'bg-cyan-100',
      'bg-blue-100',
      'bg-indigo-100',
      'bg-violet-100',
      'bg-purple-100',
      'bg-pink-100',
      'bg-rose-100',
    ]
    const getCategoryColor = (name: string = '') => {
      let hash = 5381
      for (let i = 0; i < name.length; i++) {
        hash = (hash * 33) ^ name.charCodeAt(i)
      }
      const index = Math.abs(hash) % categoryColors.length
      return categoryColors[index]
    }
  const dispatch = store.dispatch as AppDispatch

  useEffect(() => {
    let isMounted = true // Prevent state updates if unmounted

    setIsLoading(true)

    const fetchAll = async () => {
      try {
        await Promise.all([
          (async () => {
            const config = {
              appName: CURRENT_USER?.appLinkName,
              reportName: 'All_Courses',
              id: courseId!,
            }
            try {
              const resultData = await dispatch(getRecordById(config)).unwrap()
              if (isMounted) setResult(resultData?.data || {})
            } catch (error) {
              console.error('❌ Error fetching data:', error)
            }
          })(),
          (async () => {
            const config = {
              appName: CURRENT_USER?.appLinkName,
              reportName: 'All_Course_Categories',
              page: 1,
              pageSize: 200,
            }
            try {
              const resultData = await dispatch(getAllRecords(config)).unwrap()
              if (resultData?.data && isMounted) {
                setCategories(resultData?.data || [])
              }
            } catch (error) {
              console.error('❌ Error fetching data:', error)
            }
          })(),
          (async () => {
            const config = {
              appName: CURRENT_USER?.appLinkName,
              reportName: 'All_Attachments',
              criteria: `Course.ID == ${courseId}`,
              page: 1,
              pageSize: 200,
            }
            try {
              const resultData = await dispatch(getAllRecords(config)).unwrap()
              if (resultData?.data && isMounted) {
                setAttachmentList(resultData?.data)
              }
            } catch (error) {
              console.error('❌ Error fetching data: All_Attachments', error)
            }
          })(),
          (async () => {
            const config = {
              appName: CURRENT_USER?.appLinkName,
              reportName: 'All_Course_Chapters',
              criteria: `Course.ID == ${courseId}`,
              page: 1,
              pageSize: 200,
            }
            try {
              const resultData = await dispatch(getAllRecords(config)).unwrap()
              if (resultData?.data && isMounted) {
                setChapterList(resultData?.data || [])
                console.log('CHAPTERS', resultData?.data)
              }
            } catch (error) {
              console.error('❌ Error fetching data:', error)
            }
          })(),
          (async () => {
            const config = {
              appName: CURRENT_USER?.appLinkName,
              reportName: 'All_Purchases',
              criteria: `(Course.ID == ${courseId})&&(User.ID == ${USER_DATA?.[0]?.ID})`,
              page: 1,
              pageSize: 200,
            }
            console.log('PURCHASES CONFIG BROWSE !', config)
            try {
              const resultData = await dispatch(getAllRecords(config)).unwrap()
              if (resultData?.data && isMounted) {
                setIsPurchased(true)
                console.log('PURCHASES NOW', resultData?.data)
              }
            } catch (error) {
              console.error('❌ Error fetching data All_Purchases:', error)
              if (isMounted) setIsPurchased(false)
            }
          })(),
        ])
      } finally {
        if (isMounted) setIsLoading(false)
        console.log({ categories, attachmentList })
      }
    }

    fetchAll()

    return () => {
      isMounted = false
    }
  }, [dispatch, REFRESH])

  const handleEnrollmentFree = async () => {
    setIsLoading(true)

    try {
      const userDataList = USER_DATA // Array of users with key 'ID'

      for (const user of userDataList) {
        const config = {
          appName: CURRENT_USER?.appLinkName,
          formName: 'Add_Purchase',
          formData: {
            data: {
              User: user.ID,
              Course: courseId,
              Price: result?.Course_Price || 0,
            },
          },
        }

        try {
          const response = await dispatch(addRecord(config)).unwrap()

          if (response?.code === 3000) {
            toast({
              title: 'Course enrolled successfully',
              // description: `User ID ${user.ID}`,
            })
          } else {
            toast({
              title: 'Something went wrong',
              description: JSON.stringify(response),
              variant: 'destructive',
            })
          }
        } catch (error) {
          toast({
            title: 'Error enrolling course',
            description: `User ID ${user.ID}: ${String(error)}`,
            variant: 'destructive',
          })
          console.error('❌ Error enrolling course for user:', user.ID, error)
        }
      }
    } finally {
      setIsLoading(false)
      dispatch(handleChangeState({ name:"REFRESH", value:Math.random()}))
    }
  }
  


  return (
    <Layout>
      {loading && <Loader />}
      {result?.ID && (
        <>
          <Layout.Body className='bg-slate-50 px-4 pb-10 pt-6 dark:bg-black'>
            {/* Hero Section */}
            <div
              className={`${getCategoryColor(
                result.Course_Category.display_value
              )} w-full rounded-2xl px-4 py-4 md:flex md:items-center md:justify-between md:gap-8`}
            >
              <div
                className={`${getCategoryColor(
                  result.Course_Category.display_value
                )} w-full rounded-2xl px-4 py-2 md:flex md:items-stretch md:gap-8`}
              >
                {/* Course Details */}
                <div className='flex flex-1 flex-col justify-between space-y-5 md:pr-8'>
                  <div>
                    <h1 className='text-3xl font-bold leading-tight text-gray-900 md:text-4xl'>
                      {result.Course_Title}
                    </h1>

                    {/* Category & Chapter Count */}
                    <div className='mt-3 flex flex-wrap items-center gap-6 text-sm text-gray-700'>
                      <div className='flex items-center gap-2'>
                        <TagIcon className='h-4 w-4 text-primary' />
                        <span className='font-medium text-gray-800'>
                          {result?.Course_Category?.display_value ||
                            'Uncategorized'}
                        </span>
                      </div>
                      <div className='flex items-center gap-2'>
                        <BookOpenCheckIcon className='h-4 w-4 text-indigo-500' />
                        <span className='font-medium text-gray-800'>
                          {(() => {
                            const publishedChapters =
                              result.Course_Chapters?.filter((ch: any) =>
                                ch.display_value?.includes('Published')
                              ) || []
                            const count = publishedChapters.length
                            return `${count} Chapter${count !== 1 ? 's' : ''}`
                          })()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Enroll Button */}
                  {purchased ? (
                    <>
                      <div className='pt-4'>
                        <button
                          onClick={() => {
                            navigate(`/student/course-start/${courseId}`)
                            setIsCollapsed(true)
                          }}
                          disabled={loading}
                          className='item-center flex w-full justify-center rounded-xl bg-primary px-4 py-3 text-lg font-semibold text-white hover:bg-purple-700'
                        >
                          Start Course
                          <ArrowRight className='ml-2' />
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className='pt-4'>
                        <button
                          onClick={
                            result.Course_Price === '' ||
                            result.Course_Price === '' ||
                            result.Course_Price === '0'
                              ? handleEnrollmentFree
                              : () => {
                                  setOpenPayment(true)
                                }
                          }
                          disabled={loading}
                          className='item-center flex w-full justify-center rounded-xl bg-primary px-4 py-3 text-lg font-semibold text-white hover:bg-purple-700'
                        >
                          <SparklesIcon className='mr-2' />
                          Enroll now for{' '}
                          {result.Course_Price === '' ||
                          result.Course_Price === '' ||
                          result.Course_Price === '0'
                            ? 'free'
                            : `$${result.Course_Price}`}
                          {loading && (
                            <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                          )}
                        </button>
                      </div>
                      <Sheet
                        open={openPayment}
                        onOpenChange={() => {
                          setOpenPayment(false)
                        }}
                      >
                        <SheetTrigger className='sr-only'>Payment</SheetTrigger>
                        <SheetContent className='max-w-md bg-[#1c2331]'>
                          {' '}
                          {/* Slightly darker bg for contrast */}
                          <SheetHeader>
                            <SheetTitle className='mb-6 text-xl font-bold tracking-tight text-white'>
                              Course Payment
                            </SheetTitle>
                          </SheetHeader>
                          <div className='flex min-h-[80vh] w-full items-center justify-center'>
                            <div className='flex w-full max-w-md flex-col items-center gap-6 rounded-2xl bg-white p-8 shadow-lg'>
                              <div className='rounded-full bg-primary/10 p-4'>
                                <CreditCard className='h-10 w-10 text-primary' />
                              </div>
                              <h1 className='text-center text-2xl font-bold text-primary'>
                                {result.Course_Title}
                              </h1>
                              <div className='w-full text-center'>
                                <div className='mb-2 text-3xl font-bold text-green-600'>
                                  ${result.Course_Price}
                                </div>
                                <div className='text-sm text-muted-foreground'>
                                  Pay securely to unlock the full course.
                                </div>
                              </div>
                              <button
                                className='mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-lg font-semibold text-white shadow transition hover:bg-primary/90'
                                onClick={handleEnrollmentFree}
                                disabled={loading} // disable button when loading
                              >
                                {loading ? (
                                  <>
                                    <Loader2 className='h-5 w-5 animate-spin' />
                                    Processing Payment...
                                  </>
                                ) : (
                                  'Pay Now'
                                )}
                              </button>
                              {/* For real payment, integrate Stripe, PayPal, etc. */}
                            </div>
                          </div>
                        </SheetContent>
                      </Sheet>
                    </>
                  )}
                </div>

                {/* Course Image */}
                <div
                  className={`rounded-lg ${getCategoryColor(result.Course_Category.display_value)} mt-6 aspect-video w-full overflow-hidden md:mt-0 md:w-[400px] md:flex-shrink-0`}
                >
                  <div
                    className='h-full w-full bg-cover bg-center transition-transform hover:scale-105 '
                    style={{
                      backgroundImage: `url(${SERVICE_ORIGIN ? SERVICE_ORIGIN : 'https://zovioncarpenter.zohocreatorportal.com'}${result.Course_Image})`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Description & Chapters */}
            <div className='mb-10 mt-5 flex flex-col gap-2 md:flex-row md:gap-3'>
              {/* Course Description */}
              <div className='w-full '>
                <h2 className='mb-4 flex items-center gap-2 text-lg font-semibold text-primary '>
                  <BookOpenCheckIcon />
                  Course Summary
                </h2>
                <Separator className='mb-2 shadow-md' />
                {result.Course_Description && (
                  <div
                    className='prose prose-sm prose-p:my-3 prose-p:leading-relaxed prose-ul:pl-5 prose-li:marker:text-primary w-full max-w-none rounded-lg border bg-background p-4 text-sm sm:p-5'
                    dangerouslySetInnerHTML={{
                      __html: result.Course_Description?.replace(
                        /<p>\s*<\/p>/g,
                        '<p><br /></p>'
                      ),
                    }}
                  />
                )}
              </div>
            </div>
            {/* Chapters List */}
            <div className='w-full'>
              <h2 className='mb-4 flex items-center gap-2 text-lg font-semibold text-primary'>
                <BookOpenCheckIcon />
                Chapters
              </h2>
              <Separator className='mb-2 shadow-md' />

              {/* Chapter Grid */}
              <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
                {chapterList
                  .filter((ch: any) => ch.Is_Published === 'true')
                  .sort(
                    (a: any, b: any) => Number(a.Position) - Number(b.Position)
                  )
                  .map((chapter: any, index: number) => {
                    const isFree = chapter.Is_Free === 'true'
                    // const videoUrl = `${SERVICE_ORIGIN ? SERVICE_ORIGIN : 'https://zovioncarpenter.zohocreatorportal.com'}${chapter.Video}`

                    return (
                      <div
                        key={chapter.ID}
                        className='flex flex-col justify-between rounded-xl border bg-background p-4 shadow-sm'
                      >
                        <h3 className='mb-2 text-base font-bold'>
                          {index + 1}. {chapter.Title}
                        </h3>

                        {/* Video Thumbnail or Lock */}
                        {chapter.Video && isFree && (
                          <div className='relative mt-auto aspect-video w-full overflow-hidden rounded-lg bg-black'>
                            <div
                              className='pointer-events-none h-full w-full bg-cover bg-center opacity-40 transition-transform hover:scale-105'
                              style={{
                                backgroundImage: `url(${SERVICE_ORIGIN ? SERVICE_ORIGIN : 'https://zovioncarpenter.zohocreatorportal.com'}${result.Course_Image})`,
                              }}
                            />
                            <div className='absolute inset-0 flex items-center justify-center'>
                              <button
                                onClick={() =>
                                  setActiveVideo(
                                    chapter?.MuxData?.display_value
                                  )
                                }
                                className='rounded-full bg-white/80 p-2 hover:bg-white'
                                title='Play video'
                              >
                                <PlayIcon className='h-6 w-6 text-indigo-600' />
                              </button>
                            </div>
                          </div>
                        )}

                        {chapter.Video && !isFree && (
                          <div className='relative mt-auto aspect-video w-full overflow-hidden rounded-lg bg-black'>
                            <div className='absolute inset-0 flex items-center justify-center'>
                              <div
                                className='rounded-full bg-white/80 p-2'
                                title='Locked chapter'
                              >
                                <LockIcon className='h-6 w-6 text-gray-600' />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
              </div>
            </div>

            {/* Video Modal */}
            {activeVideo && (
              <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4'>
                <div className='group relative h-full w-full overflow-hidden rounded-lg bg-black shadow-lg '>
                  <button
                    className='
    pointer-events-none absolute right-2 top-2 z-10 rounded-full bg-white/90
    p-1 opacity-0 transition-all duration-200
    group-hover:pointer-events-auto group-hover:opacity-100
    hover:bg-white
  '
                    onClick={() => setActiveVideo(null)}
                  >
                    <XIcon className='h-5 w-5 text-black' />
                  </button>

                  <MuxPlayer
                    // primaryColor='#6c63ff'

                    // loading='viewport'

                    className='h-full w-full rounded-lg'
                    style={{ '--pip-button': 'none' }}
                    playbackId={activeVideo}
                    autoPlay={true}
                    {...({ player_pip_enabled: 'false' } as any)}
                  />
                  {/* <video
                    src={activeVideo}
                    controls
                    autoPlay
                    className='h-full w-full rounded-lg'
                  /> */}
                </div>
              </div>
            )}
          </Layout.Body>
        </>
      )}
    </Layout>
  )
}

export default CourseLandingPage
