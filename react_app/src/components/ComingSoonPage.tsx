import { Clock } from 'lucide-react'

export default function ComingSoonPage() {
  return (
    <div className='flex min-h-[80vh] w-full items-center justify-center'>
      <div className='flex flex-col items-center gap-6'>
        <div className='rounded-full bg-muted p-6 shadow'>
          <Clock className='h-12 w-12 text-primary' />
        </div>
        <h1 className='text-2xl font-bold text-primary'>Coming Soon</h1>
        <p className='max-w-xs text-center text-base text-muted-foreground'>
          This feature is under development.
          <br />
          Please check back later!
        </p>
      </div>
    </div>
  )
}
