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
  BookOpenCheck,
  EyeIcon,
  File,
  LayoutDashboardIcon,
  ListChecks,
  RefreshCwIcon,
  TagIcon,
  Trash2Icon,
} from 'lucide-react'
import { useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Banner from '@/components/custom/banner'
import TitleForm from '../components/title-form'
import DescriptionForm from '../components/decription-form'
import ImageForm from '../components/image-form'
import NotFoundError from '@/pages/errors/not-found-error'
import { toast } from '@/components/ui/use-toast'
import CategoryForm from '../components/category-form'
import Loader from '@/components/loader'
import { useConfettiStore } from '@/hooks/use-confetti-store'
import { Badge } from '@/components/ui/badge'
import PriceForm from '../components/price-form'
import AttachmentForm from '../components/attachment-form'
import { TopNav } from '@/components/top-nav'
import ChapterForm from '../components/chapter-form'


export default function TeacherCoursesById() {
  const confetti = useConfettiStore()
  const { id } = useParams<{ id: string }>()
  const [result, setResult] = useState<any>({})
  const [categories, setCategories] = useState<any>([])
  const [chapterList, setChapterList] = useState<any>([])
  const [attachmentList, setAttachmentList] = useState<any>([])
  const [loading, setIsLoading] = useState<any>(true)
  const { CURRENT_USER, REFRESH } = useSelector(
    (state: RootState) => state.zoho
  )
  const dispatch = store.dispatch as AppDispatch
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
        
        // console.log({ result })
        setIsLoading(false)
      } catch (error) {
        console.error('❌ Error fetching data:', error)
        setIsLoading(false)
      }
    }

    const fetchCategories = async () => {
      const config = {
        appName: CURRENT_USER?.appLinkName,
        reportName: 'All_Course_Categories',
        page: 1,
        pageSize: 200,
      }
      

      try {
        const resultData = await dispatch(getAllRecords(config)).unwrap()
        console.log('CATEGORIES', resultData)
        if (resultData?.data) {
          // console.log({ result })
          setCategories(resultData.data || [])
        }
        // setResult(resultData.data)
      } catch (error) {
        console.error('❌ Error fetching data:', error)
      }
    }

    const fetchAttachments = async () => {
      const config = {
        appName: CURRENT_USER?.appLinkName,
        reportName: 'All_Attachments',
        criteria: `Course.ID == ${id}`,
        page: 1,
        pageSize: 200,
      }
      

      try {
        const resultData = await dispatch(getAllRecords(config)).unwrap()
        console.log('GET_ATTACHMENTS', resultData)
        if (resultData?.data) {
          // console.log({ result })
          setAttachmentList(resultData?.data)
        }
        // setResult(resultData.result?.data)
      } catch (error) {
        console.error('❌ Error fetching data:', error)
      }
    }

    const fetchChapters = async () => {
      const config = {
        appName: CURRENT_USER?.appLinkName,
        reportName: 'All_Course_Chapters',
        page: 1,
        pageSize: 200,
        criteria: `Course.ID == ${id}`,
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
    fetchCategories()
    fetchChapters()
    fetchAttachments()
  }, [dispatch, refreshKey, REFRESH])
  // Reusable helper function
  const isMeaningful = (value: any) => {
    if (typeof value === 'string') {
      const cleaned = value.replace(/<[^>]*>/g, '').trim()
      return cleaned.length > 0
    }
    return Boolean(value)
  }

  const requiredFields = [
    result?.Course_Title,
    result?.Course_Description,
    result?.Course_Image,
    result?.Course_Category,
    chapterList.some((chapter: any) => chapter.Is_Published === 'true'),
  ]

  const totalFields = requiredFields.length
  const completeFields = requiredFields.filter(isMeaningful).length
  const isComplete = requiredFields.every(isMeaningful)

  useEffect(() => {
    if (refreshKey > 0) toast({ title: 'Refreshed successfully' })
  }, [refreshKey])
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
      console.log('updateRecord',{response})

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

  const handlePublished = async () => {
    setIsLoading(true)
    const config = {
      appName: CURRENT_USER?.appLinkName,
      reportName: 'All_Courses',
      id: result.ID,
      data: { Status: 'Published' },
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
    //       formData: { Status: 'Published' },
    //     },
    //   },
    // }
    try {
      const response = await dispatch(updateRecord(config)).unwrap()
      console.log('updateRecord', { response })
      if (response?.code === 3000) {
        toast({
          title: 'Course Updated',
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
        title: 'Error updating course',
        description: String(error),
        variant: 'destructive',
      })
      console.error('❌ Error adding record:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const topNav = [
    {
      title: 'dashboard.general',
      href: `/teacher-courses/${id}`,
      isActive: true,
    },
    {
      title: 'dashboard.enrollees',
      href: `/teacher-courses/${id}/course-enrollees`,
      isActive: false,
    },

    {
      title: 'dashboard.settings',
      href: `/teacher-courses/${id}/course-settings`,
      isActive: false,
    },
    {
      title: 'dashboard.analytics',
      href: `/teacher-courses/${id}/course-analytics`,
      isActive: false,
    },
  ]

  return (
    <Layout>
      {/* ===== Top Heading ===== */}

      {loading && <Loader />}

      {result?.ID && (
        <>
          <Layout.Header sticky className='flex justify-between'>
            <TopNav links={topNav} />
          </Layout.Header>
          <Layout.Body>
            {/* HEADER */}
            <div className='mb-4 flex w-full justify-between'>
              <div className='space-y-0 pt-0'>
                <div className='flex items-center'>
                  <h1 className='text-1xl flex items-center justify-center font-bold tracking-tight md:text-2xl'>
                    Course Setup
                    {result.Status === 'Published' && (
                      <Badge className='ml-2 text-xs '>Published</Badge>
                    )}
                  </h1>
                </div>

                {result.Status !== 'Published' && (
                  <>
                    <div className='flex items-center gap-2 text-xs text-muted-foreground'>
                      <span>
                        Required fields ({completeFields}/{totalFields})
                      </span>

                      <div className='flex gap-1'>
                        {Array.from({ length: totalFields }).map((_, i) => (
                          <div
                            key={i}
                            className={`h-2 w-4 rounded-sm ${
                              i < completeFields ? 'bg-[#4955bd]' : 'bg-muted-foreground'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className='flex gap-2'>
                {result.Status !== 'Published' ? (
                  <Button
                    size={'sm'}
                    onClick={handlePublished}
                    className='dark:text-white'
                    disabled={!isComplete}
                  >
                    <BookOpenCheck className=' mr-2 h-4 w-4' /> Publish
                  </Button>
                ) : (
                  <Button
                    size={'sm'}
                    onClick={handleSetAsDraft}
                    variant={'outline'}
                    disabled={!isComplete || loading}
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
            {result?.Status !== 'Published' && (
              <div className='mb-6 mt-2'>
                <Banner label='This course is currently unpublished. Students will not be able to view or access it until it is published.' />
              </div>
            )}
            <div className='mb-4 mt-2 grid grid-cols-1 gap-6 md:grid-cols-2'>
              {/* LEFT COLUMN */}

              <div className='space-y-2'>
                <div className='flex items-center gap-x-1 text-primary/90 '>
                  <LayoutDashboardIcon className='h-5 w-5 font-bold' />
                  <h2 className='text-lg font-bold '>Customize your course</h2>
                </div>
                <div className='space-y-4'>
                  <TitleForm initialData={result} courseId={result.ID} />
                  <ImageForm initialData={result} courseId={result.ID} />
                  <DescriptionForm initialData={result} courseId={result.ID} />

                  <CategoryForm
                    initialData={result}
                    courseId={result.ID}
                    options={categories.map((category: any) => ({
                      label: category.Category_Name,
                      value: category.ID,
                    }))}
                  />
                </div>
              </div>
              {/* RIGHT COLUMN */}
              <div className='space-y-6'>
                <div>
                  <div className='flex items-center gap-x-2'>
                    <div className='flex items-center justify-center gap-1 text-primary/90'>
                      <ListChecks className='h-5 w-5 font-bold' />
                      <h2 className='text-lg font-bold'>Course Chapters</h2>
                    </div>
                  </div>
                  <div className='sr-only mb-6 mt-2'>
                    <Banner label='Under construction!!!' />
                  </div>
                  <ChapterForm
                    initialData={chapterList}
                    courseId={result.ID}
                    courseStatus={result?.Status}
                  />
                </div>
                <div>
                  <div className='flex items-center gap-x-2'>
                    <div className='flex items-center justify-center gap-1 text-primary/90'>
                      <TagIcon className='h-5 w-5 font-bold' />
                      <h2 className='text-lg font-bold'>Set Course Price</h2>
                    </div>
                  </div>
                  <PriceForm initialData={result} courseId={result.ID} />
                </div>
                <div>
                  <div className='flex items-center gap-x-2'>
                    <div className='flex items-center justify-center gap-1 text-primary/90'>
                      <File className='h-5 w-5 font-bold' />
                      <h2 className='text-lg font-bold'>
                        Resources & Attachments
                      </h2>
                    </div>
                  </div>
                  <AttachmentForm
                    initialData={attachmentList}
                    courseId={result.ID}
                    courseStatus={result?.Status}
                  />
                </div>
              </div>
            </div>
          </Layout.Body>
        </>
      )}

      {!result?.ID && !loading && <NotFoundError />}
    </Layout>
  )
}



