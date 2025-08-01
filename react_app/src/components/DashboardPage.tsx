import { BookOpen, CircleDashed, Timer, CheckCircle2 } from 'lucide-react'

type Course = {
  id: string
  title: string
  description: string
  status: 'not_started' | 'in_progress' | 'completed'
}

const mockCourses: Course[] = [
  {
    id: '1',
    title: 'Mastering Zoho CRM',
    description:
      'A complete guide to streamlining sales & customer management.',
    status: 'completed',
  },
  {
    id: '2',
    title: 'Simplify Project Management with Zoho Projects',
    description: 'Step-by-step course for mastering Zoho Projects.',
    status: 'in_progress',
  },
  {
    id: '3',
    title: 'Automate Workflows in Zoho',
    description: 'Learn how to build automations and save time.',
    status: 'not_started',
  },
  // ...add more as needed
]

export default function DashboardPageStudent() {
  const totalCourses = mockCourses.length
  const totalNotStarted = mockCourses.filter(
    (c) => c.status === 'not_started'
  ).length
  const totalInProgress = mockCourses.filter(
    (c) => c.status === 'in_progress'
  ).length
  const totalCompleted = mockCourses.filter(
    (c) => c.status === 'completed'
  ).length

  return (
    <div className='mx-auto w-full'>
      {/* Top Stats */}
      <div className='mb-8 grid grid-cols-1 gap-4 md:grid-cols-4'>
        <StatCard
          title='Total Courses'
          value={totalCourses}
          icon={<BookOpen className='h-7 w-7 text-primary' />}
        />
        <StatCard
          title='Not Yet Started'
          value={totalNotStarted}
          icon={<CircleDashed className='h-7 w-7 text-yellow-500' />}
        />
        <StatCard
          title='In Progress'
          value={totalInProgress}
          icon={<Timer className='h-7 w-7 text-blue-500' />}
        />
        <StatCard
          title='Completed'
          value={totalCompleted}
          icon={<CheckCircle2 className='h-7 w-7 text-green-500' />}
        />
      </div>

      {/* Course Cards */}
      <div>
        <h2 className='mb-4 text-xl font-semibold'>All Courses</h2>
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {mockCourses.map((course) => (
            <div
              key={course.id}
              className='flex flex-col gap-3 rounded-xl border bg-white p-5 shadow-md'
            >
              <div className='flex items-center gap-2'>
                <BookOpen className='h-5 w-5 text-primary' />
                <span className='text-lg font-semibold'>{course.title}</span>
              </div>
              <p className='text-sm text-muted-foreground'>
                {course.description}
              </p>
              <div className='mt-auto flex items-center justify-between'>
                <span
                  className={
                    course.status === 'completed'
                      ? 'text-sm font-semibold text-green-600'
                      : course.status === 'in_progress'
                        ? 'text-sm font-semibold text-blue-600'
                        : 'text-sm font-semibold text-yellow-600'
                  }
                >
                  {course.status === 'completed'
                    ? 'Completed'
                    : course.status === 'in_progress'
                      ? 'In Progress'
                      : 'Not Yet Started'}
                </span>
                {/* Add a button or action as needed */}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Stat Card Component
function StatCard({
  title,
  value,
  icon,
}: {
  title: string
  value: number
  icon: React.ReactNode
}) {
  return (
    <div className='flex items-center gap-4 rounded-xl border bg-white px-5 py-6 shadow-sm'>
      <div>{icon}</div>
      <div>
        <div className='text-2xl font-bold'>{value}</div>
        <div className='text-xs text-muted-foreground'>{title}</div>
      </div>
    </div>
  )
}
