import { Routes, Route, useNavigate } from 'react-router-dom'
import { Suspense, lazy, useEffect } from 'react'
import AppShell from '@/components/app-shell'
// import AppShellFullScreen from './components/app-shell-fullscreen'
import Dashboard from '@/pages/dashboard'
import Tasks from '@/pages/tasks'
import Chats from '@/pages/chats'
import Apps from '@/pages/apps'
import GeneralError from '@/pages/errors/general-error'
import NotFoundError from '@/pages/errors/not-found-error'
import MaintenanceError from '@/pages/errors/maintenance-error'
import UnauthorisedError from '@/pages/errors/unauthorised-error'
// import ComingSoon from './components/coming-soon'
import Loader from './components/loader'
import PickChapterPrompt from './pages/student/components/PickChapterPrompt'
import CourseCompletePage from './pages/student/components/CourseCompletePage'
import ComingSoonPage from './components/ComingSoonPage'
import { useDispatch, useSelector } from 'react-redux'
import { handleChangeState } from './features/zoho/zohoSlice'
import { RootState } from './store/store'

// 🌟 Lazy settings pages
const SettingsLayout = lazy(() => import('@/pages/settings'))
// const SettingsProfile = lazy(() => import('@/pages/settings/profile'))
// const SettingsAccount = lazy(() => import('@/pages/settings/account'))
// const SettingsAppearance = lazy(() => import('@/pages/settings/appearance'))
// const SettingsNotify = lazy(() => import('@/pages/settings/notifications'))
// const SettingsDisplay = lazy(() => import('@/pages/settings/display'))
const SettingsErrorEx = lazy(() => import('@/pages/settings/error-example'))
// 🌟 Teacher pages
const TeacherCoursesPage = lazy(() => import('@/pages/teacher/courses'))
const TeacherCoursesByIdPage = lazy(() => import('@/pages/teacher/courses-by-id'))
const TeacherChaptersByIdPage = lazy(() => import('@/pages/teacher/chapters-by-id'))
const AppsPage = lazy(() => import('@/pages/apps'))
const CourseLandingPage = lazy(() => import('@/pages/student/browse'))
const CourseSettingsPage = lazy(
  () => import('@/pages/teacher/courses/settings')
)

// 🌟 Dashboard page
const DashboardPage = lazy(() => import('@/pages/dashboard'))

const StartCoursePage = lazy(() => import('@/pages/student/course'))  
const StartCourseLayout = lazy(() => import('@/pages/student'))

export default function AppRoutes() {
  const navigate = useNavigate()
  const dispatch = useDispatch();
   const { getWidgetParams } = useSelector(
     (state: RootState) => state.zoho
   )

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const serviceOrigin = params.get('serviceOrigin')
    console.log('serviceOrigin', serviceOrigin)
    
    dispatch(handleChangeState({name:"SERVICE_ORIGIN", value:serviceOrigin}))

    const page = getWidgetParams?.page

    console.log('Redirecting to page:', page)
    if (page) {
      navigate(`/${page}`, { replace: true })
    }
    else {
      navigate(`/`, { replace: true })
      
    }
  }, [])
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        {/* All protected pages live under AppShell */}
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path='tasks' element={<Tasks />} />
          <Route path='chats' element={<Chats />} />
          <Route path='apps' element={<Apps />} />
          <Route path='teacher-courses' element={<TeacherCoursesPage />} />
          <Route
            path='teacher-courses/:id'
            element={<TeacherCoursesByIdPage />}
          />
          <Route
            path='teacher-courses/:id/course-settings'
            element={<CourseSettingsPage />}
          />
          {/* <Route
            path='teacher-courses/:id/course-enrollees'
            element={<ComingSoonPage />}
          /> */}
          <Route
            path='teacher-courses/:id/chapters/:chapterId'
            element={<TeacherChaptersByIdPage />}
          />

          <Route path='student-browse' element={<AppsPage />} />
          <Route
            path='student/course-details/:courseId'
            element={<CourseLandingPage />}
          />
          {/* <Route
            path='student/course-start/:courseId'
            element={<StartCoursePage />}
          /> */}

          <Route
            path='student/course-start/:courseId'
            element={<StartCourseLayout />}
            errorElement={<GeneralError />}
          >
            <Route index element={<PickChapterPrompt />} />
            <Route path='chapters/:chapterId' element={<StartCoursePage />} />
            <Route
              path='chapters/:chapterId/completed'
              element={<CourseCompletePage />}
            />
          </Route>

          {/* ⚙️ Settings branch */}
          <Route
            path='settings'
            element={<SettingsLayout />}
            errorElement={<GeneralError />}
          >
            <Route index element={<ComingSoonPage />} />
            <Route path='account' element={<ComingSoonPage />} />
            <Route path='appearance' element={<ComingSoonPage />} />
            <Route path='notifications' element={<ComingSoonPage />} />
            <Route path='display' element={<ComingSoonPage />} />
            <Route
              path='error-example'
              element={<SettingsErrorEx />}
              errorElement={<GeneralError className='h-[50svh]' minimal />}
            />
          </Route>
        </Route>

        {/* Auth (outside AppShell) */}
        <Route path='sign-in' element={<Dashboard />} />
        <Route path='sign-up' element={<div>Sign Up</div>} />

        {/* Error pages */}
        <Route path='404' element={<NotFoundError />} />
        <Route path='401' element={<UnauthorisedError />} />
        <Route path='503' element={<MaintenanceError />} />
        <Route path='500' element={<GeneralError />} />

        {/* Fallback */}
        <Route path='*' element={<NotFoundError />} />
      </Routes>
    </Suspense>
  )
}
