import { Layout } from '@/components/custom/layout'
import { Search } from '@/components/search'
import ThemeSwitch from '@/components/theme-switch'
import { UserNav } from '@/components/user-nav'
import { DataTable } from './components/data-table'
import { columns } from './components/columns'
import { tasks } from './data/tasks'
import { useEffect, useState } from 'react'

import { invokeCustomApi } from '@/features/zoho/zohoSlice'
import { AppDispatch, store } from '@/store/store'
import { toast } from '@/components/ui/use-toast'

export default function Tasks() {
  const [result, setResult] = useState({})
  const dispatch = store.dispatch as AppDispatch
  useEffect(() => {
    const fetchData = async () => {
      const config = {
        identifier: 'CURRENT_USERNAME',
        api_name: 'fetch_current_username',
        content_type: 'application/json',
        http_method: 'GET' as 'GET', // ✅ 'as const' ensures it's a string literal
        public_key: 'qDjHxS689bX1RAUtV7635zjyE',
        query_params: 'email=zovioncarpenter@gmail.com',
      }

      try {
        const resultData = await dispatch(invokeCustomApi(config)).unwrap()
        console.log('RESULT_DATA', resultData)
        setResult(resultData)
        toast({
          title: 'Fetch Result:',
          description: (
            <pre className='mt-2 w-[340px] rounded-md bg-slate-950 p-4'>
              <code className='text-white'>
                {JSON.stringify(resultData, null, 2)}
              </code>
            </pre>
          ),
        })
      } catch (error) {
        console.error('❌ Error fetching data:', error)
      }
    }

    fetchData()
  }, [dispatch]) // ✅ dependency array should include dispatch
  return (
    <Layout>
      {/* ===== Top Heading ===== */}
      <Layout.Header sticky>
        <Search />
        <div className='ml-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <UserNav />
        </div>
      </Layout.Header>

      <Layout.Body>
        <div className='mb-2 flex items-center justify-between space-y-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Welcome back!</h2>
            <p className='text-muted-foreground'>
              Here&apos;s a list of your tasks for this month!
            </p>
            <p>{JSON.stringify(result)}</p>
          </div>
        </div>
        <div className='-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-x-12 lg:space-y-0'>
          <DataTable data={tasks} columns={columns} />
        </div>
      </Layout.Body>
    </Layout>
  )
}
