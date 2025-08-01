import { Layout } from '@/components/custom/layout'
import { DataTable } from './components/data-table'
import { columns } from './components/columns'

import { useEffect, useState } from 'react'

import { getAllRecords } from '@/features/zoho/zohoSlice'
import { AppDispatch, RootState, store } from '@/store/store'
import { AddCourseDialog } from './components/add-course-dialog'
import { useSelector } from 'react-redux'
import Loader from '@/components/loader'
import EmptyState from '@/components/empty-state'

export default function TeacherCourses() {
  const [result, setResult] = useState([])
  const [isFetching, setIsFetching] = useState(true)
  const dispatch = store.dispatch as AppDispatch
  const { CURRENT_USER, REFRESH } = useSelector(
    (state: RootState) => state.zoho
  )

  useEffect(() => {
    const fetchCourses = async () => {
      setIsFetching(true)
      const config = {
        appName: CURRENT_USER?.appLinkName,
        reportName: 'All_Courses',
        page: 1,
        pageSize: 200,
      }

      try {
        const resultData = await dispatch(getAllRecords(config)).unwrap()
        setResult(resultData?.data || [])
      } catch (error) {
        console.error('❌ Error fetching data:', error)
      } finally {
        setIsFetching(false)
      }
    }

    fetchCourses()
  }, [dispatch, REFRESH, CURRENT_USER])

  return (
    <Layout>
      {/* ===== Top Heading ===== */}
      <Layout.Header sticky className='flex justify-between'>
        <div className='space-y-0 pt-2'>
          <h1 className='text-1xl font-bold tracking-tight md:text-2xl'>
            Teacher Courses
          </h1>
          <p className='line-clamp-1 text-xs text-muted-foreground'>
            Manage your courses with ease—view details, organize content, and
            track student engagement all in one place.
          </p>
        </div>
        <AddCourseDialog />
      </Layout.Header>

      <Layout.Body>
        <div className='-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-x-12 lg:space-y-0'>
          {isFetching ? (
            <Loader />
          ) : result.length > 0 ? (
            <DataTable data={result} columns={columns} />
          ) : (
            <EmptyState />
          )}
        </div>
      </Layout.Body>
    </Layout>
  )
}
