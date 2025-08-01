import { BookOpen } from 'lucide-react' // or any icon you prefer

export default function PickChapterPrompt() {
  return (
    <div className='flex h-[70vh] w-full items-center justify-center'>
      <div className='flex flex-col items-center gap-4'>
        <div className='rounded-full bg-muted p-6 shadow'>
          <BookOpen className='h-12 w-12 text-primary' />
        </div>
        <h2 className='text-lg font-semibold text-primary'>
          Please pick a chapter to start
        </h2>
        <p className='max-w-xs text-center text-sm text-muted-foreground'>
          Select a chapter from the navigation to begin your course.
        </p>
      </div>
    </div>
  )
}
