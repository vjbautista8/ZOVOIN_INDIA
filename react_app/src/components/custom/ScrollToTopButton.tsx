// components/custom/ScrollToTopButton.tsx
'use client'

import { useEffect, useState } from 'react'

import ThemeSwitch from '../theme-switch'

export default function ScrollToTopButton() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 200)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  //   const scrollToTop = () => {
  //   console.log("SCROLL TOP")
  //   window.scrollTo({ top: 0, behavior: 'smooth' })
  // }

//   if (!isVisible) return null
  console.log('ScrollY:', window.scrollY, 'Visible:', isVisible)
  return (
    <div
      className='fixed bottom-2 right-2 z-[100] rounded-full bg-primary text-white shadow-md transition hover:bg-primary/90'
    >
      {/* <ArrowUp className='h-5 w-5' /> */}
      <ThemeSwitch/>
    </div>
  )
}
