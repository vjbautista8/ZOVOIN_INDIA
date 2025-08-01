import { ColumnDef } from '@tanstack/react-table'

import { Badge } from '@/components/ui/badge'
// import { Checkbox } from '@/components/ui/checkbox'
import { DataTableColumnHeader } from './data-table-column-header'
// import { DataTableRowActions } from './data-table-row-actions'

// import { labels, priorities, statuses } from '../data/data'
import { Task } from '../data/schema'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Image } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useNavigate } from 'react-router-dom'
const categoryColors = [
  'bg-red-100',
  'bg-orange-100',
  'bg-amber-100',
  'bg-yellow-100',
  'bg-lime-100',
  'bg-green-100',
  'bg-teal-100',
  'bg-cyan-100',
  'bg-blue-100',
  'bg-indigo-100',
  'bg-violet-100',
  'bg-purple-100',
  'bg-pink-100',
  'bg-rose-100',
]
const getCategoryColor = (name: string = '') => {
  let hash = 5381
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 33) ^ name.charCodeAt(i)
  }
  const index = Math.abs(hash) % categoryColors.length
  return categoryColors[index]
}
export const columns: ColumnDef<Task>[] = [
  // {
  //   id: 'actions',
  //   cell: ({ row }) => <DataTableRowActions row={row} />,
  // },
  // {
  //   id: 'select',
  //   header: ({ table }) => (
  //     <Checkbox
  //       checked={
  //         table.getIsAllPageRowsSelected() ||
  //         (table.getIsSomePageRowsSelected() && 'indeterminate')
  //       }
  //       onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
  //       aria-label='Select all'
  //       className='translate-y-[2px]'
  //     />
  //   ),
  //   cell: ({ row }) => (
  //     <Checkbox
  //       checked={row.getIsSelected()}
  //       onCheckedChange={(value) => row.toggleSelected(!!value)}
  //       aria-label='Select row'
  //       className='translate-y-[2px]'
  //     />
  //   ),
  //   enableSorting: false,
  //   enableHiding: false,
  // },
  // {
  //   accessorKey: 'ID',
  //   header: ({ column }) => (
  //     <DataTableColumnHeader column={column} title='Title' />
  //   ),
  //   cell: ({ row }) => <div className='w-[80px]'>{row.getValue('ID')}</div>,
  //   enableSorting: false,
  //   enableHiding: false,
  // },
  {
    accessorKey: 'Course_Title',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Course Title' />
    ),
    cell: ({ row }) => {
      const navigate = useNavigate()
      const handleManage = () => {
        navigate(`/teacher-courses/${row.original.ID}`)
      }
      const category = row.original.Course_Category
      const label =
        typeof category === 'object' &&
        category !== null &&
        'display_value' in category
          ? (category as { display_value: string }).display_value
          : category
      return (
        <div className='flex justify-items-start'>
          <Avatar className='w-30 aspect-[16/9] h-20 rounded-sm'>
            <AvatarImage
              src={`https://creator.zoho.com${row.original.Course_Image}`}
              alt='Avatar'
              className='object-cover transition hover:scale-105'
              loading='lazy'
            />
            <AvatarFallback className='rounded-sm text-sm'>
              <Image />
            </AvatarFallback>
          </Avatar>
          <div className='m-auto ml-2 flex flex-col justify-start gap-3'>
            <span
              onClick={handleManage}
              className='font-base line-clamp-3 max-w-32 tracking-tighter hover:cursor-pointer hover:text-primary hover:underline sm:max-w-72  md:max-w-[20rem]'
            >
              {row.getValue('Course_Title')}
            </span>
            <span>
              {label && (
                <Badge
                  variant='outline'
                  className={`${getCategoryColor(label)} dark:text-black`}
                >
                  {label}
                </Badge>
              )}
            </span>
          </div>
        </div>
      )
    },
  },
  {
    accessorKey: 'Course_Category',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Course  Category' />
    ),
    cell: ({ row }) => {
      const category = row.original.Course_Category
      const label =
        typeof category === 'object' &&
        category !== null &&
        'display_value' in category
          ? (category as { display_value: string }).display_value
          : category
      if (!label) return

      return <Badge variant='outline'>{label}</Badge>
    },
    enableColumnFilter: true,
    meta: {
      hidden: true,
    },
    filterFn: (row, _id, value) => {
      const category = row.original.Course_Category
      const label =
        typeof category === 'object' &&
        category !== null &&
        'display_value' in category
          ? (category as { display_value: string }).display_value
          : category

      return value.includes(label)
    },
  },
  {
    accessorKey: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ row }) => {
      const rawStatus = row.original.Status
      const status = rawStatus === 'Published' ? 'Published' : 'Draft'

      return (
        <div className='flex justify-items-start'>
          <Badge
            variant='outline'
            className={cn(
              status === 'Published' ? 'bg-primary text-white' : 'bg-secondary'
            )}
          >
            {status}
          </Badge>
        </div>
      )
    },

    enableColumnFilter: true,

    filterFn: (row, _id, value) => {
      const rawStatus = row.original?.Status || ''
      const normalizedStatus = rawStatus === 'Published' ? 'Published' : 'Draft'
      return value.includes(normalizedStatus)
    },
  },

  {
    accessorKey: 'Course_Price',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Course Price' />
    ),
    cell: ({ row }) => {
      const price =
        row.original.Course_Price !== '' ? row.original.Course_Price : 'Free'

      return <span>{price}</span>
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
]
