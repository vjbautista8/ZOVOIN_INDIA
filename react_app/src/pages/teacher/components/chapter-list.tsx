import { useEffect, useState } from 'react'
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from '@hello-pangea/dnd'
import { cn } from '@/lib/utils'
import { BookOpenCheckIcon, EyeIcon, Grip, Pencil } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
interface ChapterRecord {
  Title: string
  ID: string
  Course: { display_value: string; ID: string }
  [key: string]: any
}
interface ChaptersListProps {
  items: ChapterRecord[]
  onReorder: (updateData: { id: string; position: number }[]) => void
  onEdit: (id: string) => void
  courseStatus: string
}
const ChapterList = ({
  items,
  onReorder,
  onEdit,
  courseStatus,
}: ChaptersListProps) => {
  const [isMounted, setIsMounted] = useState(false)
  const [chapters, setChapters] = useState(items)
  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    setChapters(items)
  }, [items])
  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return

    const items = Array.from(chapters)
    const [reorderedItem] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, reorderedItem)

    setChapters(items)

    // Always use Math.min and Math.max to get correct slice range
    const startIndex = Math.min(result.source.index, result.destination.index)
    const endIndex = Math.max(result.source.index, result.destination.index)

    const updatedChapters = items.slice(startIndex, endIndex + 1)

    const bulkUpdateData = updatedChapters.map((chapter) => ({
      id: chapter.ID,
      position: items.findIndex((item) => item.ID === chapter.ID),
    }))

    onReorder(bulkUpdateData)
  }
  if (!isMounted) {
    return null
  }
  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId='chapters'>
        {(provided) => (
          <div
            {...provided.droppableProps}
            ref={provided.innerRef}
            className='max-h-[19.5rem] overflow-auto pr-1'
          >
            {chapters.map((chapter, index) => (
              <Draggable
                key={chapter.ID}
                draggableId={chapter.ID}
                index={index}
              >
                {(provided) => (
                  <div
                    className={cn(
                      'mb-4 flex items-center gap-x-2 rounded-md border border-slate-200 bg-slate-200 text-sm text-slate-700',
                      chapter.isPublished &&
                        'border-sky-200 bg-sky-100 text-sky-700'
                    )}
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                  >
                    {courseStatus !== 'Published' ? (
                      <div
                        className={cn(
                          'rounded-l-md border-r border-r-slate-200  px-2 py-3 transition hover:bg-slate-300',
                          chapter.isPublished &&
                            'border-r-sky-200 hover:bg-sky-200'
                        )}
                        {...provided.dragHandleProps}
                      >
                        <Grip className='h-5 w-5' />
                      </div>
                    ) : (
                      <>
                        <div
                          className={cn(
                            'rounded-l-md border-r border-r-slate-200  px-2 py-3 transition hover:bg-slate-300',
                            chapter.isPublished &&
                              'border-r-sky-200 hover:bg-sky-200'
                          )}
                          
                        >
                          <BookOpenCheckIcon className='h-5 w-5' />
                        </div>
                      </>
                    )}
                    <span className='font-bold'>{chapter.Title}</span>
                    <div className='ml-auto flex items-center gap-x-2 pr-2'>
                      {chapter.Is_Free === 'true' && <Badge>Free</Badge>}
                      <Badge
                        className={cn(
                          'bg-slate-500',
                          chapter.Is_Published === 'true' && 'bg-sky-700'
                        )}
                      >
                        {chapter.Is_Published === 'true'
                          ? 'Published'
                          : 'Draft'}
                      </Badge>
                      {courseStatus !== 'Published' && (
                        <Pencil
                          className='h-4 w-4 cursor-pointer opacity-50 transition hover:font-bold hover:text-primary hover:opacity-100'
                          onClick={() => onEdit(chapter.ID)}
                        />
                      )}
                      {courseStatus == 'Published' && (
                        <EyeIcon
                          className='h-4 w-4 cursor-pointer opacity-50 transition hover:font-bold hover:text-primary hover:opacity-100'
                          onClick={() => onEdit(chapter.ID)}
                        />
                      )}
                    </div>
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  )
}

export default ChapterList
