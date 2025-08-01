import Loader from '@/components/loader'
import { addRecord, deleteRecord, getAllRecords, getRecordById, handleChangeState } from '@/features/zoho/zohoSlice'
import { AppDispatch, RootState, store } from '@/store/store'
import { BookOpen, Loader2, Maximize2, Minimize2 } from 'lucide-react'
import MuxPlayer from '@mux/mux-player-react'
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useParams } from 'react-router-dom'
import { Button } from '@/components/custom/button'
import { Separator } from '@/components/ui/separator'
import { toast } from '@/components/ui/use-toast'

type ChapterData = {
  [key: string]: any
  // add other properties as needed
}

const StartCoursePage = () => {
  
    const { courseId, chapterId } = useParams<{ courseId: string, chapterId: string }>()
    const dispatch = store.dispatch as AppDispatch
    const [chapterData, setChapterData] = useState<ChapterData>({})
    
  const [loading, setLoading] = useState(true)
  const [loadingComplete, setLoadingComplete] = useState(false)
  const [loadingIncomplete, setLoadingIncomplete] = useState(false)
  const [purchased, setIsPurchased] = useState<any>(false);
  const [chapterCompleted, setChapterCompleted] = useState(false)
  
    
    const { CURRENT_USER, USER_DATA, REFRESH } = useSelector(
      (state: RootState) => state.zoho
    )
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [hovered, setHovered] = useState(false)

    // Classnames for container
    const containerClass = isFullscreen
      ? 'fixed inset-0 z-[100] flex items-center justify-center bg-black/90 w-screen h-screen m-0 p-0'
      : 'relative flex aspect-[16/9] min-h-[220px] w-full items-center justify-center rounded-lg border bg-background p-2 shadow-sm group'
  

  const handleMarkAsComplete = async () => {
    setLoadingComplete(true)
    // Logic to mark the chapter as complete
    const config = {
      appName: CURRENT_USER?.appLinkName,
      formName: 'User_Progress',
      formData: {
        data: {
          User: USER_DATA?.[0]?.ID,
          Chapter: chapterId,
          Course: courseId,
        },
      },
    }

    try {
      const response = await dispatch(addRecord(config)).unwrap()

      if (response?.code === 3000) {
        toast({
          title: 'Chapter marked as completed',
          // description: `User ID ${user.ID}`,
        })
      } else {
        toast({
          title: 'Something went wrong',
          description: JSON.stringify(response),
          variant: 'destructive',
        })
      }
    } catch (error) {
      toast({
        title: 'Error marking chapter as complete',
        description: `User ID ${USER_DATA?.[0]?.ID}: ${String(error)}`,
        variant: 'destructive',
      })
      console.error(
        '❌ Error marking chapter as complete for user:',
        USER_DATA?.[0]?.ID,
        error
      )
    }finally {
      setLoadingComplete(false)
      
      dispatch(handleChangeState({ name: "REFRESH" , value: Math.random() }))
    }
  }

  const handleSetAsIncomplete = async () => {
    setLoadingIncomplete(true)


    // const configGetProgress = {
    //   appName: CURRENT_USER?.appLinkName,
    //   reportName: 'All_User_Progress',
    //   criteria: `(Chapter.ID == ${chapterId})&&(User.ID == ${USER_DATA?.[0]?.ID})`,
    //   page: 1,
    //   pageSize: 200,
    // }
    // const resultDataProgress = await dispatch(
    //   getAllRecords(configGetProgress)
    // ).unwrap()
    // console.log('PROGRESS DATA', resultDataProgress)
    // if (resultDataProgress?.data?.length !== 0) { 
    //   for (const progress of resultDataProgress.data) {
    //     console.log('Deleting progress ID:', progress.ID)
    //     const config = {
    //       appName: CURRENT_USER?.appLinkName,
    //       reportName: 'User_Progress',
    //       id: progress.ID,
    //     }

    //     try {
    //       const response = await dispatch(deleteRecord(config)).unwrap()
    //       console.log("DELETE PROGRESS RESP",{response})

    //       if (response?.code === 3000) {
    //         toast({
    //           title: 'Chapter marked as incomplete',
    //         })
    //       } else {
    //         toast({
    //           title: 'Something went wrong',
    //           description: JSON.stringify(response),
    //           variant: 'destructive',
    //         })
    //       }
    //     } catch (error) {
    //       toast({
    //         title: 'Error marking chapter as incomplete',
    //         description: `User ID ${USER_DATA?.[0]?.ID}: ${String(error)}`,
    //         variant: 'destructive',
    //       })
    //       console.error(
    //         '❌ Error marking chapter as incomplete for user:',
    //         USER_DATA?.[0]?.ID,
    //         error
    //       )
    //     }
    //   }
    // }
    // Logic to mark the chapter as complete
    const config = {
      appName: CURRENT_USER?.appLinkName,
      reportName: 'All_User_Progress',
      criteria: `(User.ID==${USER_DATA?.[0]?.ID}&&Chapter.ID==${chapterId})`,
    }

    try {
      const response = await dispatch(deleteRecord(config)).unwrap()
      console.log("DELETE CHAPTER RESP",{response})

      if (response?.code === 3000) {
        toast({
          title: 'Chapter marked as incomplete',
          // description: `User ID ${user.ID}`,
        })
      } else {
        toast({
          title: 'Something went wrong',
          description: JSON.stringify(response),
          variant: 'destructive',
        })
      }
    } catch (error) {
      toast({
        title: 'Error marking chapter as incomplete',
        description: `User ID ${USER_DATA?.[0]?.ID}: ${String(error)}`,
        variant: 'destructive',
      })
      console.error(
        '❌ Error marking chapter as incomplete for user:',
        USER_DATA?.[0]?.ID,
        error
      )
    } finally {
      setLoadingIncomplete(false)
      dispatch(handleChangeState({ name: 'REFRESH', value: Math.random() }))
    }
  }

    useEffect(() => {
      let isMounted = true // avoid setting state if unmounted
      setLoading(true)

      const fetchAll = async () => {
        try {
          // Await all requests in parallel
          await Promise.all([
            (async () => {
              try {
                const config = {
                  appName: CURRENT_USER?.appLinkName,
                  reportName: 'All_Course_Chapters',
                  id: chapterId!,
                }
                const resultData = await dispatch(
                  getRecordById(config)
                ).unwrap()
                if (isMounted) setChapterData(resultData?.data || {})
              } catch (error) {
                console.error('Failed to fetch chapter data:', error)
              }
            })(),

            (async () => {
              try {
                const config = {
                  appName: CURRENT_USER?.appLinkName,
                  reportName: 'All_Purchases',
                  criteria: `(Course.ID == ${courseId})&&(User.ID == ${USER_DATA?.[0]?.ID})`,
                  page: 1,
                  pageSize: 200,
                }
                console.log('PURCHASES CONFIG', config)
                const resultData = await dispatch(
                  getAllRecords(config)
                ).unwrap()
                if (resultData?.data && isMounted) {
                  setIsPurchased(true)
                  console.log('PURCHASES STUDENT', resultData?.data)
                }
              } catch (error) {
                console.error('❌ Error fetching data All_Purchases:', error)
                if (isMounted) setIsPurchased(false)
              }
            })(),
            (async () => {
              try {
                const config = {
                  appName: CURRENT_USER?.appLinkName,
                  reportName: 'All_User_Progress',
                  criteria: `(Chapter.ID == ${chapterId})&&(User.ID == ${USER_DATA?.[0]?.ID})`,
                  page: 1,
                  pageSize: 200,
                }
                console.log('PROGRESS CONFIG', config)
                const resultData = await dispatch(
                  getAllRecords(config)
                ).unwrap()
                if (resultData?.data && isMounted) {
                  if (resultData?.data && isMounted) {
                    setChapterCompleted(true)
                    
                    console.log('CHAPTER COMPLETED STUDENT', resultData?.data)
                     console.log('PROGRESS STUDENT', resultData?.data, USER_DATA?.[0]?.ID, chapterId)
                  }
                 
                }
              } catch (error) {
                console.error('❌ Error fetching data All_User_Progress:', error)
                if (isMounted) setChapterCompleted(false)
              }
            })(),
          ])
        } finally {
          if (isMounted) setLoading(false)
        }
      }

      fetchAll()

      return () => {
        isMounted = false
      }
    }, [chapterId, REFRESH])

    if (loading) {
        return <Loader />
    }

    if(!purchased) {
        return <div>You have not enrolled in this course.</div>
    }

    return (
      <div className=' flex flex-col gap-1'>
        {/* Heading */}
        <div className='mb-1 ml-4 flex items-center gap-3 align-top'>
          <BookOpen className='h-6 w-6 text-primary' />
          <h2 className='text-lg font-bold text-primary'>
            {chapterData?.Title || 'Chapter Title Not Available'}
          </h2>
        </div>
        {/* Add pr-4 for right margin inside scroll area */}
        <div className='mb-4 flex w-full flex-col gap-4 overflow-y-auto pr-4'>
          <div className='w-full flex-1'>
            <div
              className={containerClass}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
            >
              {/* Fullscreen Button */}
              {(hovered || isFullscreen) && (
                <button
                  type='button'
                  onClick={() => setIsFullscreen((f) => !f)}
                  className='absolute right-4 top-4 z-20 rounded-full bg-black/70 p-2 text-white shadow transition hover:bg-black/90 focus:outline-none'
                  title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                >
                  {isFullscreen ? (
                    <Minimize2 size={20} />
                  ) : (
                    <Maximize2 size={20} />
                  )}
                </button>
              )}

              <div className='flex h-full w-full items-center justify-center'>
                {chapterData?.MuxData?.display_value ? (
                  <MuxPlayer
                    className='h-full w-full'
                    style={{ '--pip-button': 'none' }}
                    playbackId={chapterData?.MuxData?.display_value}
                    {...({ player_pip_enabled: 'false' } as any)}
                  />
                ) : (
                  <div className='flex h-full w-full flex-col items-center justify-center'>
                    <p className='w-full text-center text-base text-muted-foreground'>
                      No video available for this chapter.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className='w-full'>
            <div className='flex items-center justify-between px-2 py-3 sm:px-4'>
              <h2 className='flex items-center gap-2 text-lg font-semibold text-primary'>
                <BookOpen />
                Chapter Summary
              </h2>
              {loadingComplete ? (
                <Button onClick={handleMarkAsComplete} disabled={loadingComplete}>
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                  Marking as complete...
                </Button>
              ) : chapterCompleted ? <Button variant={'outline'} disabled={loadingIncomplete} onClick={handleSetAsIncomplete}>{ loadingIncomplete ? <Loader2 className='mr-2 h-4 w-4 animate-spin' /> : 'Set as Incomplete'     }</Button> : (
                <Button onClick={handleMarkAsComplete}>Mark as complete</Button>
              )}
            </div>

            <Separator className='mb-2 shadow-md' />
            {chapterData.Description && (
              <div
                className='prose prose-sm prose-p:my-3 prose-p:leading-relaxed prose-ul:pl-5 prose-li:marker:text-primary w-full max-w-none rounded-lg border bg-background p-4 text-sm sm:p-5'
                dangerouslySetInnerHTML={{
                  __html: chapterData.Description?.replace(
                    /<p>\s*<\/p>/g,
                    '<p><br /></p>'
                  ),
                }}
              />
            )}
          </div>
        </div>
      </div>
    )
}

export default StartCoursePage
