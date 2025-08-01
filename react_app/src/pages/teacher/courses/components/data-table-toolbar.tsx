import { Cross2Icon } from '@radix-ui/react-icons'
import { Table } from '@tanstack/react-table'

import { Button } from '@/components/custom/button'
import { Input } from '@/components/ui/input'
// import { DataTableViewOptions } from '../components/data-table-view-options'

import {  statuses } from '../data/data'
import { DataTableFacetedFilter } from './data-table-faceted-filter'
import { AppDispatch, RootState, store } from '@/store/store'
import { useSelector } from 'react-redux'
import { useEffect, useState } from 'react'
import { getAllRecords } from '@/features/zoho/zohoSlice'

interface DataTableToolbarProps<TData> {
  table: Table<TData>
}

export function DataTableToolbar<TData>({
  table,
}: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0
  const { CURRENT_USER, REFRESH } = useSelector(
    (state: RootState) => state.zoho
  )
  const [categories, setCategories] = useState<any>([])
  const dispatch = store.dispatch as AppDispatch
  useEffect(() => {
     
  
    const fetchCategories = async () => {
      const config = {
        appName: CURRENT_USER?.appLinkName,
        reportName: 'All_Course_Categories',
        page: 1,
        pageSize: 200,
      }
        // const config = {
        //   identifier: 'GET_CATEGORIES',
        //   api_name: 'fetch-records',
        //   content_type: 'application/json',
        //   http_method: 'POST' as 'POST',
        //   public_key: '0Tq7XFmMrWmkm2mUNrsZNhe03',
        //   payload: {
        //     args: {
        //       ownerName: CURRENT_USER?.scope,
        //       appName: CURRENT_USER?.appLinkName,
        //       reportName: 'All_Course_Categories',
        //     },
        //   },
        // }
  
        try {
          const resultData = await dispatch(getAllRecords(config)).unwrap()
          if (resultData?.data) {
            const formatted = resultData.data.map((item: any) => ({
              label: item.Category_Name,
              value: item.Category_Name,
            }))
            setCategories(formatted)
          }
        } catch (error) {
          console.error('❌ Error fetching data:', error)
        }
      }
  
      
  
      
  
      
      fetchCategories()
      
    }, [dispatch, REFRESH])

  return (
    <div className='flex items-center justify-between'>
      <div className='flex flex-1 flex-col-reverse items-start gap-y-2 sm:flex-row sm:items-center sm:space-x-2'>
        <Input
          placeholder='Search courses...'
          value={
            (table.getColumn('Course_Title')?.getFilterValue() as string) ?? ''
          }
          onChange={(event) =>
            table.getColumn('Course_Title')?.setFilterValue(event.target.value)
          }
          className='h-8 w-[150px] lg:w-[250px]'
        />
        <div className='flex gap-x-2'>
          {table.getColumn('status') && (
            <DataTableFacetedFilter
              column={table.getColumn('status')}
              title='Status'
              options={statuses}
            />
          )}
          <DataTableFacetedFilter
            column={table.getColumn('Course_Category')}
            title='Category'
            options={categories}
          />
          {/* {table.getColumn('priority') && (
            <DataTableFacetedFilter
              column={table.getColumn('priority')}
              title='Priority'
              options={priorities}
            />
          )} */}
        </div>
        {isFiltered && (
          <Button
            variant='ghost'
            onClick={() => table.resetColumnFilters()}
            className='h-8 px-2 lg:px-3'
          >
            Reset
            <Cross2Icon className='ml-2 h-4 w-4' />
          </Button>
        )}
      </div>
      {/* <DataTableViewOptions table={table} /> */}
    </div>
  )
}
