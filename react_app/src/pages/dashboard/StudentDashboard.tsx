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
import { BookOpen, BookOpenCheckIcon, CheckCircle2, CircleDashed, Gift, TagIcon, Timer } from 'lucide-react'
import EmptyState from '@/components/empty-state'
import { useNavigate } from 'react-router-dom'
import TeacherDashboard from './TeacherDashboard'
type StatCounts = {
  totalCourses: number
  notStarted: number
  inProgress: number
  completed: number
  courses: {
    [courseId: string]: {
      id: string
      title: string
      totalPublishedChapters: number
      completedChapters: number
      percent: number
      status: 'not_started' | 'in_progress' | 'completed'
    }
  }
}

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

export default function StudentDashboardPage() {
  const [sort, setSort] = useState('ascending')
  const [appType, setAppType] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [result, setResult] = useState([])
  const [categories, setCategories] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isFetching, setIsFetching] = useState(true)
  const [userPurchases, setUserPurchases] = useState<any[]>([])
  const [userProgress, setUserProgress] = useState<any[]>([])
  const [statusFilter, setStatusFilter] = useState('all')

  const { CURRENT_USER, REFRESH, USER_DATA, SERVICE_ORIGIN } = useSelector(
    (state: RootState) => state.zoho
  )
 const [stats, setStats] = useState<StatCounts>({
   totalCourses: 0,
   notStarted: 0,
   inProgress: 0,
   completed: 0,
   courses: {}, // <-- Make sure this is an object, not an array
 })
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

        // Add statusFilter to the filter chain
        const filteredCourses = allCourses.filter((course: any) => {
          if (appType === 'free' && course.Course_Price !== '') return false
          if (appType === 'paid' && course.Course_Price === '') return false
          if (
            categoryFilter !== 'all' &&
            course.Course_Category?.display_value !== categoryFilter
          )
            return false

          // --- STATUS FILTER HERE ---
          if (
            statusFilter !== 'all' &&
            stats.courses &&
            stats.courses[course.ID]?.status !== statusFilter
          ) {
            return false
          }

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

    const fetchUserPurchase = async () => {
      const config = {
        appName: CURRENT_USER?.appLinkName,
        reportName: 'All_Purchases',
        criteria: `(User.ID == ${USER_DATA?.[0]?.ID})`,
        page: 1,
        pageSize: 200,
      }

      try {
        const resultData = await dispatch(getAllRecords(config)).unwrap()
        if (resultData.data) {
          console.log('USER PURCHASES', resultData.data)
          setUserPurchases(resultData.data)
        }
      } catch (error) {
        console.error('❌ Error fetching All_Purchases:', error)
      }
    }

    const fetchUserProgress = async () => {
      const config = {
        appName: CURRENT_USER?.appLinkName,
        reportName: 'All_User_Progress',
        criteria: `(User.ID == ${USER_DATA?.[0]?.ID})`,
        page: 1,
        pageSize: 200,
      }

      try {
        const resultData = await dispatch(getAllRecords(config)).unwrap()
        if (resultData.data) {
          console.log('USER PROGRESS', resultData.data)
          setUserProgress(resultData.data)
        }
      } catch (error) {
        console.error('❌ Error fetching All_User_Progress:', error)
      }
    }

    fetchCategories()
    fetchData()
    fetchUserPurchase()
    fetchUserProgress()
  }, [dispatch, REFRESH, CURRENT_USER, appType, categoryFilter,statusFilter])

  const filteredCourses = result
    .sort((a: any, b: any) =>
      sort === 'ascending'
        ? a.Course_Title?.localeCompare(b.Course_Title)
        : b.Course_Title?.localeCompare(a.Course_Title)
    )
    .filter((course: any) =>
      course.Course_Title?.toLowerCase().includes(searchTerm.toLowerCase())
    )

  
  useEffect(() => {
    if (!USER_DATA?.[0]?.ID) return

    const userId = USER_DATA[0].ID

    // Only consider purchases for this user
    const userPurchasesForUser = userPurchases.filter(
      (purchase) => purchase['User.ID'] === userId
    )

    // 1. Build a mapping: courseID -> published chapters
    const publishedChaptersMap: Record<string, string[]> = {}
    userPurchasesForUser.forEach((purchase) => {
      const courseId = purchase['Course.ID']
      const allChapters: string[] = purchase['Course.Course_Chapters'] || []
      const published = allChapters
        .filter((ch) => ch.endsWith(' - Published'))
        .map((ch) => ch.replace(' - Published', '').trim())
      publishedChaptersMap[courseId] = published
    })

    // 2. Build a mapping: courseID -> completed published chapters (by user)
    const userCompletedMap: Record<string, Set<string>> = {}
    userProgress
      .filter((progress) => progress['User.ID'] === userId)
      .forEach((progress) => {
        const courseId = progress['Course.ID']
        const chapterTitle = progress.Chapter.display_value
        if (
          publishedChaptersMap[courseId] &&
          publishedChaptersMap[courseId].includes(chapterTitle)
        ) {
          if (!userCompletedMap[courseId]) {
            userCompletedMap[courseId] = new Set()
          }
          userCompletedMap[courseId].add(chapterTitle)
        }
      })

    // 3. For each purchased course, determine the status
    let notStarted = 0
    let inProgress = 0
    let completed = 0
    const courses: Record<
      string,
      {
        id: string
        title: string
        totalPublishedChapters: number
        completedChapters: number
        percent: number
        status: 'not_started' | 'in_progress' | 'completed'
      }
    > = {}

    userPurchasesForUser.forEach((purchase) => {
      const courseId = purchase['Course.ID']
      const courseTitle = purchase.Course.display_value
      const publishedChapters = publishedChaptersMap[courseId] || []
      const completedChapters = userCompletedMap[courseId]
        ? userCompletedMap[courseId].size
        : 0
      const totalPublishedChapters = publishedChapters.length

      let status: 'not_started' | 'in_progress' | 'completed' = 'not_started'
      let percent = 0
      if (totalPublishedChapters === 0) {
        status = 'not_started'
      } else if (completedChapters === 0) {
        status = 'not_started'
      } else if (completedChapters < totalPublishedChapters) {
        status = 'in_progress'
      } else if (completedChapters === totalPublishedChapters) {
        status = 'completed'
      }

      if (totalPublishedChapters > 0) {
        percent = Math.round((completedChapters / totalPublishedChapters) * 100)
      }

      if (status === 'not_started') notStarted += 1
      else if (status === 'in_progress') inProgress += 1
      else if (status === 'completed') completed += 1

      courses[courseId] = {
        id: courseId,
        title: courseTitle,
        totalPublishedChapters,
        completedChapters,
        percent,
        status,
      }
    })

    setStats({
      totalCourses: userPurchasesForUser.length,
      notStarted,
      inProgress,
      completed,
      courses, // Now an object, not an array
    })
  }, [userProgress, userPurchases, USER_DATA])


  return (
    <Layout>
      {/* <Layout.Header sticky className='flex justify-between'>
        <div className='space-y-0 pt-2'>
          <h1 className='text-xl font-bold tracking-tight md:text-2xl'>
            {USER_DATA?.[0]?.Type_field === 'Instructor'
              ? 'Instructor Dashboard'
              : 'Student Dashboard'}
          </h1>
          {USER_DATA?.[0]?.Type_field === 'Instructor' ? (
            <p className='line-clamp-1 text-xs text-muted-foreground'>
              Welcome! View your course progress, track achievements, and jump
              back into learning. Explore new topics, enroll in fresh content,
              and master skills at your own pace.
            </p>
          ) : (
            <>
              <p className='line-clamp-1 text-xs text-muted-foreground'>
                Welcome! View your course progress, track achievements, and jump
                back into learning. Explore new topics, enroll in fresh content,
                and master skills at your own pace.
              </p>
            </>
          )}
        </div>
      </Layout.Header> */}

      <Layout.Body className='flex flex-col'>
        {USER_DATA?.[0]?.Type_field === 'Instructor' ? (
          <TeacherDashboard />
        ) : (
          <>
            <div className='mb-4 mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
              <StatCard
                title='Total Courses'
                value={stats?.totalCourses}
                icon={<BookOpen className='h-7 w-7 text-white' />}
                color='primary'
                onClick={() => setStatusFilter('all')}
              />
              <StatCard
                title='Not Yet Started'
                value={stats.notStarted}
                icon={<CircleDashed className='h-7 w-7 text-yellow-500' />}
                color='yellow'
                onClick={() => setStatusFilter('not_started')}
              />
              <StatCard
                title='In Progress'
                value={stats.inProgress}
                icon={<Timer className='h-7 w-7 text-blue-500' />}
                color='blue'
                onClick={() => setStatusFilter('in_progress')}
              />
              <StatCard
                title='Completed'
                value={stats.completed}
                icon={<CheckCircle2 className='h-7 w-7 text-green-500' />}
                color='green'
                onClick={() => setStatusFilter('completed')}
              />
            </div>
            <div className='mb-2 flex w-full flex-wrap items-center justify-between gap-4'>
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
                <Select
                  value={categoryFilter}
                  onValueChange={setCategoryFilter}
                >
                  <SelectTrigger className='w-auto'>
                    <SelectValue>
                      {categoryFilter === 'all'
                        ? 'All Categories'
                        : categoryFilter}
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
                {/* --- Course Status Filter --- */}
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className='w-40'>
                    <SelectValue>
                      {
                        {
                          all: 'All Status',
                          not_started: 'Not Yet Started',
                          in_progress: 'In Progress',
                          completed: 'Completed',
                        }[statusFilter]
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All Status</SelectItem>
                    <SelectItem value='not_started'>Not Yet Started</SelectItem>
                    <SelectItem value='in_progress'>In Progress</SelectItem>
                    <SelectItem value='completed'>Completed</SelectItem>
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
              <>
                <ul className='no-scrollbar grid gap-4 overflow-auto pb-16 pt-4 md:grid-cols-2 lg:grid-cols-3 '>
                  {filteredCourses
                    .filter(
                      (course: any) =>
                        stats?.courses[course.ID]?.percent !== undefined
                    )
                    .map((course: any) => (
                      <li
                        onClick={() =>
                          navigate(`/student/course-details/${course.ID}`)
                        }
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

                        <h4 className='mb-1 font-semibold'>
                          {course.Course_Title}
                        </h4>

                        <div className='flex-1' />

                        <div className='mt-2 flex items-center justify-between'>
                          <div className='flex min-w-[100px] flex-col items-center gap-0 text-sm text-muted-foreground'>
                            <div className='mt-1 text-xs text-muted-foreground'>
                              {stats?.courses[course.ID]?.percent || 0}%
                              completed
                            </div>
                            <div className='mt-1 h-2 w-full max-w-xs rounded-full bg-muted'>
                              <div
                                className='h-2 rounded-full bg-primary'
                                style={{
                                  width: `${stats?.courses[course.ID]?.percent || 0}%`,
                                }}
                              />
                            </div>
                          </div>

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
              </>
            )}
          </>
        )}
      </Layout.Body>
    </Layout>
  )
}



// Stat Card Component
type StatCardProps = {
  title: string
  value: number
  icon: React.ReactNode
  color?: string
  gradientFrom?: string
  gradientTo?: string
  onClick?: () => void
}

function StatCard({
  title,
  value,
  icon,
  color = 'primary',
  gradientFrom,
  gradientTo,
  onClick,
}: StatCardProps) {
  // Fallback to color-based gradients if not provided
  const from =
    gradientFrom ||
    (color === 'yellow'
      ? 'from-yellow-400'
      : color === 'blue'
        ? 'from-blue-500'
        : color === 'green'
          ? 'from-green-500'
          : color === 'primary'
            ? 'from-primary'
            : 'from-gray-500')

  const to =
    gradientTo ||
    (color === 'yellow'
      ? 'to-amber-200'
      : color === 'blue'
        ? 'to-cyan-400'
        : color === 'green'
          ? 'to-lime-400'
          : color === 'primary'
            ? 'to-purple-500'
            : 'to-gray-400')

  const ringColor =
    color === 'yellow'
      ? 'ring-yellow-300'
      : color === 'blue'
        ? 'ring-blue-300'
        : color === 'green'
          ? 'ring-green-300'
          : color === 'primary'
            ? 'ring-primary/30'
            : 'ring-gray-300'

  return (
    <div
      tabIndex={0}
      role='button'
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onClick?.()
      }}
      className={`
        group flex cursor-pointer select-none
        items-center gap-4 rounded-2xl
        border border-transparent bg-gradient-to-br
        from-white/70 to-[#eceaff]/80
        px-7 py-7
        shadow-lg outline-none
        backdrop-blur-lg
        transition-all
        duration-200 hover:-translate-y-1 hover:border-primary/30
        hover:shadow-2xl
        focus-visible:ring-2 focus-visible:ring-primary
        dark:from-[#232334]/90 dark:to-[#17172e]/90
        dark:shadow-[#111123]/50
      `}
      style={{
        boxShadow:
          '0 4px 32px 0 rgba(128,84,246,0.06), 0 1.5px 6px 0 rgba(80,64,146,0.07)',
      }}
    >
      <div
        className={`
          rounded-xl
          bg-gradient-to-br ${from} ${to}
          dark:from-${color}-700/70 dark:to-${color}-800/70
          flex items-center justify-center p-3 shadow
          ring-2 ${ringColor}
          transition group-hover:scale-105 group-hover:ring-4
        `}
      >
        {icon}
      </div>
      <div>
        <div
          className={`
            bg-gradient-to-r text-4xl font-extrabold
            tracking-tight ${from} ${to}
            bg-clip-text text-transparent
            drop-shadow
          `}
        >
          {value}
        </div>
        <div className='text-base font-semibold text-gray-700 dark:text-gray-300'>
          {title}
        </div>
      </div>
    </div>
  )
}




