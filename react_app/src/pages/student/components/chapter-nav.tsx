import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { buttonVariants } from '@/components/custom/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { CheckCircle2, Pause } from 'lucide-react'

interface SidebarNavProps extends React.HTMLAttributes<HTMLElement> {
  items: {
    isCompletedChapter: boolean
    href: string
    title: string
    icon: JSX.Element
  }[]
}

export default function ChaptersNav({
  className,
  items,
  ...props
}: SidebarNavProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [val, setVal] = useState(pathname ?? '/settings')

  const handleSelect = (e: string) => {
    setVal(e)
    navigate(e)
  }

  return (
    <>
      {/* Mobile Dropdown */}
      <div className='p-2 md:hidden'>
        <Select value={val} onValueChange={handleSelect}>
          <SelectTrigger className='h-12 w-full min-w-[180px]'>
            <SelectValue placeholder='Select chapter' />
          </SelectTrigger>
          <SelectContent>
            {items.map((item, idx) => (
              <SelectItem key={item.href} value={item.href}>
                <div className='flex items-center gap-3 px-2 py-2'>
                  <span className='font-semibold text-muted-foreground'>
                    {idx + 1}.
                  </span>
                  <span className='text-lg'>{item.icon}</span>
                  <span className='text-left text-base'>{item.title}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Desktop Nav */}
      <div className='hidden max-h-[83vh] w-full overflow-x-auto overflow-y-auto bg-background px-2 py-4 pt-0 md:block'>
        <nav
          className={cn(
            'flex space-x-2 lg:flex-col lg:space-x-0 lg:space-y-2',
            className
          )}
          {...props}
        >
          {items.map((item, idx) => (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                buttonVariants({ variant: 'ghost' }),
                pathname === item.href
                  ? 'bg-muted font-semibold text-primary hover:bg-muted'
                  : 'hover:bg-accent hover:underline',
                'flex items-center gap-x-3 rounded-lg px-4 py-3 transition-all duration-150'
              )}
            >
              <span className='w-5 text-right font-semibold tabular-nums text-muted-foreground'>
                {idx + 1}.
              </span>
              <span className='flex items-center justify-center text-lg'>
                {item.isCompletedChapter ? (
                  <CheckCircle2 size={15} className='text-green-500' />
                ) : pathname === item.href ? (
                  <Pause size={15} />
                ) : (
                  item.icon
                )}
                
              </span>
              <span className='flex-1 truncate text-left'>{item.title}</span>
            </Link>
          ))}
        </nav>
      </div>
    </>
  )
}
