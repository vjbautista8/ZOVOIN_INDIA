'use client'
import { cva, VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { AlertTriangle, CheckCircleIcon } from 'lucide-react'

const bannerVariants = cva(
  'border  p-4 text-sm flex items-center w-full ',
  {
    variants: {
      variant: {
        warning: 'bg-yellow-200/80 border-yellow-30 text-primary rounded-md',
        success: 'bg-emerald-700 border-yellow-800 text-secondary rounded-md',
      },
    },
    defaultVariants: {
      variant: 'warning',
    },
  }
)

interface BannerProps extends VariantProps<typeof bannerVariants> {
  label: string
}

const iconMap = {
  warning: AlertTriangle,
  success: CheckCircleIcon,
}
const Banner = ({ label, variant }: BannerProps) => {
  const Icon = iconMap[variant || 'warning']

  return (
    <div className={cn(bannerVariants({ variant }))}>
      <Icon className='mr-2 h-10 w-10 md:h-4 md:w-4' />
      {label}
    </div>
  )
}

export default Banner
