import { Layout } from '@/components/custom/layout'
// import { Search } from '@/components/search'
// import ThemeSwitch from '@/components/theme-switch'
// import { UserNav } from '@/components/user-nav'
// import { DataTable } from './components/data-table'
// import { columns } from './components/columns'
// import { tasks } from './data/tasks'
import { useEffect, useState } from 'react'

import { getAllRecords, getRecordById, handleChangeState, updateRecord } from '@/features/zoho/zohoSlice'
import { AppDispatch, RootState, store } from '@/store/store'
// import { toast } from '@/components/ui/use-toast'
import { Button } from '@/components/custom/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  AlbumIcon,
  AlertTriangleIcon,
  BookOpenCheck,
  EyeIcon,
  LayoutDashboardIcon,
  
  RefreshCwIcon,
  
  Trash2Icon,
  Undo2Icon,
  VideoIcon,
} from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Banner from '@/components/custom/banner'


import NotFoundError from '@/pages/errors/not-found-error'
import { toast } from '@/components/ui/use-toast'

import Loader from '@/components/loader'
import { useConfettiStore } from '@/hooks/use-confetti-store'
import { Badge } from '@/components/ui/badge'




import ChapterTitleForm from './components/chapter-title-form'
import ChapterDescription from './components/chapter-description-form'
import ChapterAccessForm from './components/chapter-access-form'
import ChapterVideoForm from './components/chapter-video-form'
import { Separator } from '@/components/ui/separator'
import { DeleteChapterDialog } from './components/delete-chapter-dialog'

export default function TeacherChapterById() {
  const confetti = useConfettiStore()
  const { id, chapterId } = useParams<{ id: string; chapterId: string }>()
  const [result, setResult] = useState<any>({})
  const [resultChapter, setResultChapter] = useState<any>({})
  
  const [chapterList, setChapterList] = useState<any>([])
  
  const [loading, setIsLoading] = useState<any>(true)
  const { CURRENT_USER, REFRESH } = useSelector(
    (state: RootState) => state.zoho
  )
  const dispatch = store.dispatch as AppDispatch
  const navigate = useNavigate()
  const [refreshKey, setRefreshKey] = useState(0)
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      const config = {
        appName: CURRENT_USER?.appLinkName,
        reportName: 'All_Courses',
        id: id!,
      }
      
      

      try {
        const resultData = await dispatch(getRecordById(config)).unwrap()
        console.log('RESULT_DATA', resultData)
        setResult(resultData?.data || {})
        // toast({
        //   title: 'Fetch Result:',
        //   description: (
        //     <pre className='mt-2 w-[340px] rounded-md bg-slate-950 p-4'>
        //       <code className='text-white'>
        //         {JSON.stringify(resultData, null, 2)}
        //       </code>
        //     </pre>
        //   ),
        // })
        // console.log({ result })
        setIsLoading(false)
      } catch (error) {
        console.error('❌ Error fetching data:', error)
        setIsLoading(false)
      }
    }

    const fetchDataChapter = async () => {
      setIsLoading(true)
      const config = {
        appName: CURRENT_USER?.appLinkName,
        reportName: 'All_Course_Chapters',
        id: chapterId!,
      }
      

      try {
        const resultData = await dispatch(getRecordById(config)).unwrap()
        console.log('RESULT_DATA_CHAPTER', resultData)
        setResultChapter(resultData?.data || {})
        setIsLoading(false)
      } catch (error) {
        console.error('❌ Error fetching data:', error)
        setIsLoading(false)
      }
    }

    const fetchChapters = async () => {
      const config = {
        appName: CURRENT_USER?.appLinkName,
        reportName: 'All_Course_Chapters',
        criteria: `Course.ID == ${id}`,
        page: 1,
        pageSize: 200,
      }
      

      try {
        const resultData = await dispatch(getAllRecords(config)).unwrap()
        console.log('GET_CHAPTERS', resultData)
        if (resultData?.data) {
          // console.log({ result })
          setChapterList(resultData?.data || [])
        }
        // setResult(resultData.result?.data)
      } catch (error) {
        console.error('❌ Error fetching data:', error)
      }
    }

    fetchData()
    fetchDataChapter()

    fetchChapters()
  }, [dispatch, refreshKey, REFRESH])
//   const requiredFields = [
//     result?.Course_Title,
//     result?.Course_Description,
//     result?.Course_Image,
//     result?.Course_Category,
//     chapterList.some((chapter: any) => chapter.Is_Published === 'true'),
//   ]

//   const totalFields = requiredFields.length
//   const completeFields = requiredFields.filter(Boolean).length
//   const isComplete = requiredFields.every(Boolean)
const isMeaningful = (value: any) => {
  if (typeof value === 'string') {
    const cleaned = value.replace(/<[^>]*>/g, '').trim()
    return cleaned.length > 0
  }
  return Boolean(value)
}
const requiredFieldsChapters = [
  resultChapter?.Title,
  resultChapter?.Description,
  resultChapter?.Video,
]

const totalFieldsChapters = requiredFieldsChapters.length

const completeFieldsChapters =
  requiredFieldsChapters.filter(isMeaningful).length

const isCompleteChapters = requiredFieldsChapters.every(isMeaningful)
  const hasPublishedChapters = chapterList.some(
    (chapter: any) => chapter.Is_Published === 'true'
  )

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1)
    // dispatch(handleChangeState({name:"REFRESH", value:Math.random()}))
  }

  const handleSetAsDraft = async () => {
    setIsLoading(true)
    const config = {
      appName: CURRENT_USER?.appLinkName,
      reportName: 'All_Courses',
      id: result.ID,
      data: { Status: 'Draft' },
    }
    // const config = {
    //   identifier: 'UPDATE_COURSE_STATUS',
    //   api_name: 'update-record-by-id',
    //   content_type: 'application/json',
    //   http_method: 'PUT' as const,
    //   public_key: '0fptYfuZPvSgTNdwe56NJtqCt',
    //   payload: {
    //     args: {
    //       ownerName: CURRENT_USER?.scope,
    //       appName: CURRENT_USER?.appLinkName,
    //       reportName: 'All_Courses',
    //       recordId: result.ID,
    //       formData: { Status: 'Draft' },
    //     },
    //   },
    // }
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
        title: 'Error updating course',
        description: String(error),
        variant: 'destructive',
      })
      console.error('❌ Error adding record:', error)
    } finally {
      setIsLoading(false)
    }
  }
  const handleSetAsDraftChapter = async () => {
    setIsLoading(true)
    const config = {
      appName: CURRENT_USER?.appLinkName,
      reportName: 'All_Course_Chapters',
      id: resultChapter.ID,
      data: { Is_Published: false, Status: 'Draft' },
    }
    // const config = {
    //   identifier: 'UPDATE_CHAPTER_STATUS',
    //   api_name: 'update-record-by-id',
    //   content_type: 'application/json',
    //   http_method: 'PUT' as const,
    //   public_key: '0fptYfuZPvSgTNdwe56NJtqCt',
    //   payload: {
    //     args: {
    //       ownerName: CURRENT_USER?.scope,
    //       appName: CURRENT_USER?.appLinkName,
    //       reportName: 'All_Course_Chapters',
    //       recordId: resultChapter.ID,
    //       formData: { Is_Published: false, Status: "Draft" },
    //     },
    //   },
    // }
    try {
      const response = await dispatch(updateRecord(config)).unwrap()

      if (response?.code === 3000) {
        toast({
          title: 'Chapter Updated',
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
        title: 'Error updating chapter',
        description: String(error),
        variant: 'destructive',
      })
      console.error('❌ Error adding record:', error)
    } finally {
      setIsLoading(false)
    }
  }

  //   const handlePublished = async () => {
  //     setIsLoading(true)
  //     const config = {
  //       identifier: 'UPDATE_COURSE_STATUS',
  //       api_name: 'update-record-by-id',
  //       content_type: 'application/json',
  //       http_method: 'PUT' as const,
  //       public_key: '0fptYfuZPvSgTNdwe56NJtqCt',
  //       payload: {
  //         args: {
  //           ownerName: CURRENT_USER?.scope,
  //           appName: CURRENT_USER?.appLinkName,
  //           reportName: 'All_Courses',
  //           recordId: result.ID,
  //           formData: { Status: 'Published' },
  //         },
  //       },
  //     }
  //     try {
  //       const response = await dispatch(invokeCustomApi(config)).unwrap()

  //       if (response?.result) {
  //         toast({
  //           title: 'Course Updated',
  //         })
  //         await dispatch(
  //           handleChangeState({ name: 'REFRESH', value: Math.random() })
  //         )
  //         confetti.onOpen()
  //       } else {
  //         toast({
  //           title: 'Something went wrong',
  //           description: JSON.stringify(response),
  //           variant: 'destructive',
  //         })
  //       }
  //     } catch (error) {
  //       toast({
  //         title: 'Error updating course',
  //         description: String(error),
  //         variant: 'destructive',
  //       })
  //       console.error('❌ Error adding record:', error)
  //     } finally {
  //       setIsLoading(false)
  //     }
  //   }

  const handlePublishedChapter = async () => {
    setIsLoading(true)
    const config = {
      appName: CURRENT_USER?.appLinkName,
      reportName: 'All_Course_Chapters',
      id: resultChapter.ID,
      data: { Is_Published: true, Status: 'Published' },
    }
    // const config = {
    //   identifier: 'UPDATE_CHAPTER_STATUS',
    //   api_name: 'update-record-by-id',
    //   content_type: 'application/json',
    //   http_method: 'PUT' as const,
    //   public_key: '0fptYfuZPvSgTNdwe56NJtqCt',
    //   payload: {
    //     args: {
    //       ownerName: CURRENT_USER?.scope,
    //       appName: CURRENT_USER?.appLinkName,
    //       reportName: 'All_Course_Chapters',
    //       recordId: resultChapter.ID,
    //       formData: { Is_Published: true, Status: 'Published' },
    //     },
    //   },
    // }
    try {
      const response = await dispatch(updateRecord(config)).unwrap()

      if (response?.code === 3000) {
        toast({
          title: 'Chapter Updated',
        })
        await dispatch(
          handleChangeState({ name: 'REFRESH', value: Math.random() })
        )
        confetti.onOpen()
      } else {
        toast({
          title: 'Something went wrong',
          description: JSON.stringify(response),
          variant: 'destructive',
        })
      }
    } catch (error) {
      toast({
        title: 'Error updating chapter',
        description: String(error),
        variant: 'destructive',
      })
      console.error('❌ Error adding record:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleBackToCourseSetup = () => {
    navigate(`/teacher-courses/${id}`)
  }

  useEffect(() => {
    if (refreshKey > 0) toast({ title: 'Refreshed successfully' })
  }, [refreshKey])

  useEffect(() => {
    if (!hasPublishedChapters && result?.Status === 'Published') {
      console.log('NO CHAPTERS PUBLISHED FOUND. COURSE UPDATED TO DRAFT')
      handleSetAsDraft()
    }
  }, [chapterList])

  return (
    <Layout>
      {/* ===== Top Heading ===== */}

      {loading && <Loader />}

      {result?.ID && (
        <>
          <Layout.Header sticky className='flex justify-between'>
            {/* HEADER */}
            <div className='flex w-full justify-between'>
              <div className='flex items-center'>
                <Button variant={'ghost'} onClick={handleBackToCourseSetup}>
                  <Undo2Icon className='mr-2 h-4 w-4' /> Back to Course Setup
                </Button>
              </div>
              <div className='space-y-0 pt-0'>
                <div className='flex items-center'>
                  <h1 className='text-1xl flex items-center justify-center font-bold tracking-tight md:text-2xl'>
                    Chapter Creation
                    {resultChapter.Is_Published === 'true' && (
                      <Badge className='ml-2 text-xs '>Published</Badge>
                    )}
                  </h1>
                </div>

                {resultChapter.Is_Published !== 'true' && (
                  <>
                    <div className='flex items-center gap-2 text-xs text-muted-foreground'>
                      <span>
                        Required fields ({completeFieldsChapters}/
                        {totalFieldsChapters})
                      </span>

                      <div className='flex gap-1'>
                        {Array.from({ length: totalFieldsChapters }).map(
                          (_, i) => (
                            <div
                              key={i}
                              className={`h-2 w-4 rounded-sm ${
                                i < completeFieldsChapters
                                  ? 'bg-[#4955bd]'
                                  : 'bg-muted-foreground'
                              }`}
                            />
                          )
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className='flex items-center gap-2'>
                {resultChapter.Is_Published !== 'true' ? (
                  <Button
                    size={'sm'}
                    onClick={handlePublishedChapter}
                    className='dark:text-white'
                    disabled={!isCompleteChapters}
                  >
                    <BookOpenCheck className=' mr-2 h-4 w-4' /> Publish
                  </Button>
                ) : (
                  <Button
                    size={'sm'}
                    onClick={handleSetAsDraftChapter}
                    variant={'outline'}
                    disabled={!isCompleteChapters || loading}
                  >
                    <AlbumIcon className=' mr-2 h-4 w-4' /> Set as Draft
                  </Button>
                )}
                <Button
                  size={'sm'}
                  onClick={() => {
                    toast({
                      title: 'Coming soon',
                      description: '',
                      variant: 'destructive',
                    })
                  }}
                  variant={'secondary'}
                  disabled={loading}
                >
                  <EyeIcon className=' mr-2 h-4 w-4' /> Preview
                </Button>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={handleRefresh}
                  className='sr-only border-destructive text-destructive hover:border-destructive hover:bg-destructive hover:text-white'
                >
                  <Trash2Icon className='h-4 w-4' />
                </Button>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size={'sm'}
                      variant={'ghost'}
                      onClick={handleRefresh}
                    >
                      <RefreshCwIcon className='h-4 w-4' />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Refresh page</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
            {/* HEADER */}
          </Layout.Header>
          <Layout.Body>
            {resultChapter?.Is_Published !== 'true' && (
              <div className='mb-6 mt-2'>
                <Banner label='This chapter hasn’t been published yet and won’t be visible to students in the course.' />
              </div>
            )}
            <div className=' mb-4 mt-2 grid grid-cols-1 gap-6 md:grid-cols-2'>
              {/* LEFT COLUMN */}

              <div className='space-y-2'>
                <div className='flex items-center gap-x-1 text-primary/90 '>
                  <LayoutDashboardIcon className='h-5 w-5 font-bold' />
                  <h2 className='text-lg font-bold '>Customize your chapter</h2>
                </div>
                <div className='space-y-4'>
                  <ChapterTitleForm
                    initialData={resultChapter}
                    chapterId={resultChapter.ID}
                  />

                  <ChapterDescription
                    initialData={resultChapter}
                    chapterId={resultChapter.ID}
                  />
                </div>
                <div>
                  <div className='flex items-center gap-x-2'>
                    <div className='flex items-center justify-center gap-1 text-primary/90'>
                      <EyeIcon className='h-5 w-5 font-bold' />
                      <h2 className='text-lg font-bold'>Access Settings</h2>
                    </div>
                  </div>
                  <ChapterAccessForm
                    initialData={resultChapter}
                    chapterId={resultChapter.ID}
                  />
                </div>
              </div>

              {/* RIGHT COLUMN */}
              <div className='space-y-6'>
                <div>
                  <div className='flex items-center gap-x-2'>
                    <div className='flex items-center justify-center gap-1 text-primary/90'>
                      <VideoIcon className='h-5 w-5 font-bold' />
                      <h2 className='text-lg font-bold'>Chapter Video</h2>
                    </div>
                  </div>
                  <div className='sr-only mb-6 mt-2'>
                    <Banner label='Under construction!!!' />
                  </div>
                  <ChapterVideoForm
                    initialData={resultChapter}
                    chapterId={resultChapter.ID}
                  />
                </div>
              </div>
            </div>
            <Separator className='shadow-lg' />
            <div className='mb-8 mt-4 rounded-lg border border-destructive bg-destructive-foreground/10 p-8'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-x-2 text-destructive'>
                  <AlertTriangleIcon className='h-5 w-5' />
                  <h2 className='text-lg font-bold'>Danger Zone</h2>
                </div>
                <div>
                  <DeleteChapterDialog
                    initialData={resultChapter}
                    courseId={id!}
                  />
                </div>
              </div>

              {/* <div className='mt-4'>
                <Banner label='This chapter must be marked as Draft before it can be deleted.' />
              </div> */}
            </div>
          </Layout.Body>
        </>
      )}

      {!result?.ID && !loading && <NotFoundError />}
    </Layout>
  )
}
