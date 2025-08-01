import { useEffect, useState } from 'react'
import {
  IconAdjustmentsHorizontal,
  IconSortAscendingLetters,
  IconSortDescendingLetters,
} from '@tabler/icons-react'
import { Layout } from '@/components/custom/layout'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { AppDispatch, RootState, store } from '@/store/store'
import { useSelector } from 'react-redux'
import { getAllRecords } from '@/features/zoho/zohoSlice'
import Loader from '@/components/loader'
import { Badge } from '@/components/ui/badge'
import { BookOpenCheckIcon, Gift, TagIcon } from 'lucide-react'
import EmptyState from '@/components/empty-state'
import { useNavigate } from 'react-router-dom'

const categoryColors = [
  'bg-red-500',
  'bg-orange-500',
  'bg-amber-500',
  'bg-yellow-500',
  'bg-lime-500',
  'bg-green-500',
  'bg-teal-500',
  'bg-cyan-500',
  'bg-blue-500',
  'bg-indigo-500',
  'bg-violet-500',
  'bg-purple-500',
  'bg-pink-500',
  'bg-rose-500',
]

const appText = new Map<string, string>([
  ['all', 'All Courses'],
  ['free', 'Free Courses'],
  ['paid', 'Paid Courses'],
])

export default function Apps() {
  const [sort, setSort] = useState('ascending')
  const [appType, setAppType] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [result, setResult] = useState([])
  const [categories, setCategories] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isFetching, setIsFetching] = useState(true)

  const { CURRENT_USER, REFRESH, SERVICE_ORIGIN } = useSelector(
    (state: RootState) => state.zoho
  )
  const dispatch = store.dispatch as AppDispatch
  const navigate = useNavigate()

  const getCategoryColor = (name: string = '') => {
    let hash = 5381
    for (let i = 0; i < name.length; i++) {
      hash = (hash * 33) ^ name.charCodeAt(i)
    }
    const index = Math.abs(hash) % categoryColors.length
    return categoryColors[index]
  }

  useEffect(() => {
    const fetchData = async () => {
      setIsFetching(true)
      const config = {
        appName: CURRENT_USER?.appLinkName,
        reportName: 'All_Courses',
        page: 1,
        pageSize: 200,
      }

      try {
        const resultData = await dispatch(getAllRecords(config)).unwrap()
        const allCourses =
          resultData?.data?.filter(
            (course: any) => course.Status === 'Published'
          ) || []

        const filteredCourses = allCourses.filter((course: any) => {
          if (appType === 'free' && course.Course_Price !== '') return false
          if (appType === 'paid' && course.Course_Price === '') return false
          if (
            categoryFilter !== 'all' &&
            course.Course_Category?.display_value !== categoryFilter
          )
            return false
          return true
        })

        setResult(filteredCourses)
      } catch (error) {
        console.error('❌ Error fetching data:', error)
      } finally {
        setIsFetching(false)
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
        if (resultData.data) {
          setCategories(resultData.data)
        }
      } catch (error) {
        console.error('❌ Error fetching categories:', error)
      }
    }

    fetchCategories()
    fetchData()
  }, [dispatch, REFRESH, CURRENT_USER, appType, categoryFilter])

  const filteredCourses = result
    .sort((a: any, b: any) =>
      sort === 'ascending'
        ? a.Course_Title?.localeCompare(b.Course_Title)
        : b.Course_Title?.localeCompare(a.Course_Title)
    )
    .filter((course: any) =>
      course.Course_Title?.toLowerCase().includes(searchTerm.toLowerCase())
    )

  return (
    <Layout fixed>
      <Layout.Header sticky className='flex justify-between'>
        <div className='space-y-0 pt-2'>
          <h1 className='text-1xl font-bold tracking-tight md:text-2xl'>
            Browse Courses
          </h1>
          <p className='line-clamp-1 text-xs text-muted-foreground'>
            Discover courses tailored to your goals — explore topics, enroll
            with ease, and start learning at your own pace.
          </p>
        </div>
      </Layout.Header>

      <Layout.Body className='flex flex-col'>
        <div className='my-4 flex flex-wrap items-center justify-between gap-4'>
          <div className='flex flex-wrap gap-4'>
            <Input
              placeholder='Search courses...'
              className='h-9 w-40 lg:w-[250px]'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Select value={appType} onValueChange={setAppType}>
              <SelectTrigger className='w-36'>
                <SelectValue>{appText.get(appType)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>All Courses</SelectItem>
                <SelectItem value='free'>Free Courses</SelectItem>
                <SelectItem value='paid'>Paid Courses</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className='w-auto'>
                <SelectValue>
                  {categoryFilter === 'all' ? 'All Categories' : categoryFilter}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>All Categories</SelectItem>
                {categories.map((cat) => {
                  const colorClass = getCategoryColor(cat.Category_Name)
                  return (
                    <SelectItem key={cat.ID} value={cat.Category_Name}>
                      <div className='flex items-center gap-2'>
                        <span
                          className={`h-3 w-3 rounded-full ${colorClass}`}
                        />
                        {cat.Category_Name}
                      </div>
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>

          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className='w-16'>
              <SelectValue>
                <IconAdjustmentsHorizontal size={18} />
              </SelectValue>
            </SelectTrigger>
            <SelectContent align='end'>
              <SelectItem value='ascending'>
                <div className='flex items-center gap-4'>
                  <IconSortAscendingLetters size={16} />
                  <span>Ascending</span>
                </div>
              </SelectItem>
              <SelectItem value='descending'>
                <div className='flex items-center gap-4'>
                  <IconSortDescendingLetters size={16} />
                  <span>Descending</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Separator className='shadow' />

        {isFetching ? (
          <Loader />
        ) : filteredCourses.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className='no-scrollbar grid gap-4 overflow-auto pb-16 pt-4 md:grid-cols-2 lg:grid-cols-3 '>
            {filteredCourses.map((course: any) => (
              <li
                onClick={() => navigate(`/student/course-details/${course.ID}`)}
                key={course.ID}
                className='flex cursor-pointer flex-col rounded-lg border bg-white/30 p-4 shadow-md backdrop-blur-md transition  hover:text-primary hover:shadow-lg dark:border-white/10 dark:bg-white/10 dark:shadow-sm'
              >
                <div
                  className='mb-4 flex aspect-[16/9] items-baseline justify-end rounded-sm transition-transform hover:scale-105'
                  style={{
                    backgroundImage: `url(${SERVICE_ORIGIN ? SERVICE_ORIGIN : 'https://zovioncarpenter.zohocreatorportal.com'}${course.Course_Image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                >
                  {course.Course_Price === '' ? (
                    <Badge className='m-2 flex items-center gap-1 bg-green-500 text-white'>
                      <Gift size={14} /> Free
                    </Badge>
                  ) : (
                    <Badge className='m-2 flex items-center gap-1 bg-blue-600 text-white'>
                      <TagIcon size={14} /> {course.Course_Price}
                    </Badge>
                  )}
                </div>

                <h4 className='mb-1 font-semibold'>{course.Course_Title}</h4>

                <div className='flex-1' />

                <div className='mt-2 flex items-center justify-between'>
                  <Badge
                    className={getCategoryColor(
                      course.Course_Category?.display_value || ''
                    )}
                  >
                    {course.Course_Category?.display_value || 'Uncategorized'}
                  </Badge>

                  {Array.isArray(course.Course_Chapters) && (
                    <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                      <BookOpenCheckIcon className='h-5 w-5' />
                      {(() => {
                        const publishedChapters =
                          course.Course_Chapters.filter((ch: any) =>
                            ch.display_value?.includes('Published')
                          ) || []
                        const count = publishedChapters.length
                        return `${count} Chapter${count !== 1 ? 's' : ''}`
                      })()}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Layout.Body>
    </Layout>
  )
}
