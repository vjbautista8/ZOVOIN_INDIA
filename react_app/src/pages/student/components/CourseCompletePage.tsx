import { CheckCircle2 } from 'lucide-react'
import { useConfettiStore } from '@/hooks/use-confetti-store'
import { useEffect } from 'react'
export default function CourseCompletePage() {
  const confetti = useConfettiStore()
  useEffect(()=>{confetti.onOpen()},[])
  return (
    <div className='flex min-h-[70vh] w-full items-center justify-center'>
      <div className='flex flex-col items-center gap-5'>
        <div className='rounded-full bg-green-100 p-6 shadow-lg'>
          <CheckCircle2 className='h-16 w-16 text-green-500' />
        </div>
        <h1 className='text-2xl font-bold text-green-700'>Congratulations!</h1>
        <p className='max-w-xs text-center text-lg text-muted-foreground'>
          You’ve completed 100% of this course.
        </p>
      </div>
    </div>
  )
}
