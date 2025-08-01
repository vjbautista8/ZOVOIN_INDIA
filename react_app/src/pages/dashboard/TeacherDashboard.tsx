import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Pie,
  PieChart,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts'
import { BookOpen, Users, CheckCircle2, ArrowUpRight, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/custom/button'

const COLORS = ['#7c3aed', '#2563eb', '#22d3ee', '#f59e42', '#f43f5e']

const studentProgressData = [
  { name: 'Completed', value: 90 },
  { name: 'In Progress', value: 25 },
  { name: 'Not Started', value: 10 },
]

const coursePerformanceData = [
  { name: 'CRM Mastery', students: 38 },
  { name: 'Zoho Projects', students: 29 },
  { name: 'API Automation', students: 17 },
  { name: 'Webhooks', students: 11 },
  { name: 'Other', students: 6 },
]

const engagementData = [
  { day: 'Mon', active: 20 },
  { day: 'Tue', active: 35 },
  { day: 'Wed', active: 45 },
  { day: 'Thu', active: 60 },
  { day: 'Fri', active: 53 },
  { day: 'Sat', active: 22 },
  { day: 'Sun', active: 10 },
]

const ratingsData = [
  { course: 'CRM Mastery', rating: 4.7 },
  { course: 'Zoho Projects', rating: 4.3 },
  { course: 'API Automation', rating: 4.9 },
  { course: 'Webhooks', rating: 4.2 },
  { course: 'Other', rating: 4.0 },
]

// Premium stat card
function StatCard({
  title,
  value,
  icon,
  color = 'primary',
}: {
  title: string
  value: number | string
  icon: React.ReactNode
  color?: string
}) {
  const colorClass =
    color === 'yellow'
      ? 'from-yellow-400 to-amber-300'
      : color === 'blue'
        ? 'from-blue-500 to-cyan-400'
        : color === 'green'
          ? 'from-green-500 to-lime-400'
          : color === 'primary'
            ? 'from-purple-500 to-indigo-400'
            : 'from-gray-500 to-gray-400'

  return (
    <div
      className={cn(
        'relative flex flex-col items-center rounded-2xl border-0 bg-gradient-to-br px-8 py-7 shadow-xl',
        'from-white/70 to-[#eceaff]/80 dark:from-[#232334]/90 dark:to-[#17172e]/90',
        'backdrop-blur-xl transition-all hover:-translate-y-1 hover:shadow-2xl dark:shadow-[#111123]/60'
      )}
      style={{
        boxShadow:
          '0 8px 40px 0 rgba(108,99,255,0.10), 0 1.5px 6px 0 rgba(80,64,146,0.08)',
      }}
    >
      {/* Top Row: Icon + Value */}
      <div className='flex w-full items-center justify-between gap-3'>
        <div
          className={`rounded-xl bg-gradient-to-br shadow-lg ${colorClass} flex items-center justify-center p-4`}
        >
          {icon}
        </div>
        <div className='bg-gradient-to-r from-primary/90 to-violet-400 bg-clip-text text-5xl font-extrabold leading-snug tracking-tight text-transparent dark:from-violet-300 dark:to-purple-400'>
          {value}
        </div>
      </div>
      {/* Bottom: Label */}
      <div className='mt-4 w-full text-center text-lg font-bold text-gray-700 dark:text-gray-200'>
        {title}
      </div>
    </div>
  )
}



export default function TeacherDashboard() {
  const navigate = useNavigate()
  
  
  return (
    <div className='mx-auto mb-4 mt-3 w-full'>
      {/* Heading */}
      <div className='mb-10 flex flex-col gap-0 md:flex-row md:items-center md:justify-between'>
        <div>
          <h1 className='text-1xl md:text-1xl mb-0 font-black tracking-tight text-primary drop-shadow-lg dark:text-violet-200'>
            Teacher Dashboard
          </h1>
          <p className=' text-sm font-medium text-muted-foreground'>
            Get a holistic view of your courses, student progress, engagement,
            and feedback.
          </p>
        </div>
        <Button onClick={() => navigate('/teacher-courses')} size={'sm'}>
          <ArrowUpRight className='mr-2 inline' /> Go to My Courses
        </Button>
      </div>

      {/* Stat cards */}
      <div className='mb-4 grid grid-cols-1 gap-7 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4'>
        <StatCard
          title='Active Students'
          value={102}
          icon={<Users className='h-8 w-8' />}
          color='blue'
        />
        <StatCard
          title='Courses Published'
          value={7}
          icon={<BookOpen className='h-8 w-8' />}
          color='primary'
        />
        <StatCard
          title='Chapters Completed'
          value={324}
          icon={<CheckCircle2 className='h-8 w-8' />}
          color='green'
        />
        <StatCard
          title='Avg. Rating'
          value={'4.6'}
          icon={<Star className='h-8 w-8' />}
          color='yellow'
        />
      </div>

      {/* Main Graphs Section */}
      <div className='mb-4 grid grid-cols-1 gap-4 md:grid-cols-2'>
        {/* Pie chart: student progress */}
        <div className='flex min-h-[320px] flex-col overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-white/70 to-indigo-100 p-7 shadow-2xl dark:from-[#232334]/80 dark:to-[#17172e]/90'>
          <h3 className='mb-5 text-xl font-extrabold text-primary dark:text-violet-300'>
            Student Progress Overview
          </h3>
          <div className='flex-1'>
            <ResponsiveContainer width='100%' height={240}>
              <PieChart>
                <Pie
                  data={studentProgressData}
                  dataKey='value'
                  nameKey='name'
                  cx='50%'
                  cy='50%'
                  innerRadius={56}
                  outerRadius={95}
                  label={({ name, value }) => `${name}: ${value}`}
                  labelLine={false}
                  paddingAngle={2}
                >
                  {studentProgressData.map((_, idx) => (
                    <Cell
                      key={`cell-${idx}`}
                      fill={COLORS[idx % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    color: '#222',
                    borderRadius: 12,
                    fontWeight: 500,
                    boxShadow: '0 4px 24px 0 #c7c7c7',
                  }}
                  wrapperStyle={{ zIndex: 9999 }}
                />
                <Legend
                  iconSize={16}
                  wrapperStyle={{
                    paddingTop: 8,
                    fontWeight: 600,
                    color: 'var(--primary)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        {/* Bar chart: course performance */}
        <div className='flex min-h-[320px] flex-col overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-white/70 to-indigo-100 p-7 shadow-2xl dark:from-[#232334]/80 dark:to-[#17172e]/90'>
          <h3 className='mb-5 text-xl font-extrabold text-primary dark:text-violet-300'>
            Enrollment per Course
          </h3>
          <div className='flex-1'>
            <ResponsiveContainer width='100%' height={240}>
              <BarChart
                data={coursePerformanceData}
                barGap={2}
                barCategoryGap={16}
              >
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis
                  dataKey='name'
                  tick={{ fill: '#6c63ff', fontWeight: 700, fontSize: 13 }}
                />
                <YAxis />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    color: '#222',
                    borderRadius: 12,
                    fontWeight: 500,
                    boxShadow: '0 4px 24px 0 #c7c7c7',
                  }}
                  wrapperStyle={{ zIndex: 9999 }}
                />
                <Bar
                  dataKey='students'
                  fill='#6c63ff'
                  radius={[8, 8, 0, 0]}
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* More Graphs */}
      <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
        {/* Line chart: engagement */}
        <div className='flex min-h-[260px] flex-col rounded-2xl border-0 bg-gradient-to-br from-white/70 to-indigo-100 p-7 shadow-2xl dark:from-[#232334]/80 dark:to-[#17172e]/90'>
          <h3 className='mb-5 text-xl font-extrabold text-primary dark:text-violet-300'>
            Weekly Engagement
          </h3>
          <ResponsiveContainer width='100%' height={140}>
            <LineChart data={engagementData}>
              <XAxis
                dataKey='day'
                tick={{ fill: '#3b82f6', fontWeight: 700, fontSize: 13 }}
              />
              <YAxis />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  color: '#222',
                  borderRadius: 12,
                  fontWeight: 500,
                  boxShadow: '0 4px 24px 0 #c7c7c7',
                }}
                wrapperStyle={{ zIndex: 9999 }}
              />
              <Line
                type='monotone'
                dataKey='active'
                stroke='#3b82f6'
                strokeWidth={3.2}
                dot={{ r: 5, fill: '#2563eb', stroke: '#fff', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        {/* Pie chart: course rating */}
        <div className='flex min-h-[200px] flex-col items-center rounded-2xl border-0 bg-gradient-to-br from-white/70 to-indigo-100 p-7 shadow-2xl dark:from-[#232334]/80 dark:to-[#17172e]/90'>
          <h3 className='mb-5 text-xl font-extrabold text-primary dark:text-violet-300'>
            Top Course Ratings
          </h3>
          <ResponsiveContainer width='100%' height={300}>
            <PieChart>
              <Pie
                data={ratingsData}
                dataKey='rating'
                nameKey='course'
                cx='50%'
                cy='50%'
                outerRadius={60}
                label={({ course, rating }) => `${course}: ${rating}`}
                labelLine={false}
                paddingAngle={3}
              >
                {ratingsData.map((_, idx) => (
                  <Cell
                    key={`cell-rating-${idx}`}
                    fill={COLORS[idx % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  color: '#222',
                  borderRadius: 12,
                  fontWeight: 500,
                  boxShadow: '0 4px 24px 0 #c7c7c7',
                }}
                wrapperStyle={{ zIndex: 9999 }}
              />
              <Legend
                iconSize={16}
                wrapperStyle={{ paddingTop: 8, fontWeight: 600 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        {/* Progress bar or custom card */}
        <div className='flex min-h-[260px] flex-col justify-between rounded-2xl border-0 bg-gradient-to-br from-white/70 to-indigo-100 p-7 shadow-2xl dark:from-[#232334]/80 dark:to-[#17172e]/90'>
          <h3 className='mb-5 text-xl font-extrabold text-primary dark:text-violet-300'>
            Completion Rate
          </h3>
          <div className='mt-auto flex flex-col gap-4'>
            <div>
              <div className='mb-1 text-5xl font-bold text-green-600 drop-shadow dark:text-green-300'>
                82%
              </div>
              <div className='text-base text-muted-foreground'>
                Average course completion rate across all students
              </div>
            </div>
            <div className='h-5 w-full overflow-hidden rounded-full bg-gray-200 shadow-inner dark:bg-gray-700'>
              <div
                className='h-full bg-gradient-to-r from-green-400 to-green-600 transition-all'
                style={{ width: '82%' }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
