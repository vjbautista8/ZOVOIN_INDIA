import { IconDatabaseOff } from '@tabler/icons-react'

interface EmptyStateProps {
  title?: string
  description?: string
}

export default function EmptyState({
  title = 'No Records Found',
  description = 'There are no records to display at the moment.',
}: EmptyStateProps) {
  return (
    <div className='flex h-[80vh] w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed'>
      <IconDatabaseOff size={72} className='text-primary' />
      <h2 className='text-4xl font-semibold text-primary'>{title}</h2>
      <p className='text-center text-sm text-muted-foreground'>{description}</p>
    </div>
  )
}
