import { IconLoader } from '@tabler/icons-react'

export default function Loader() {
  return (
    <div className='flex h-svh w-full items-center justify-center opacity-90'>
      <IconLoader className='animate-spin' size={32} />
      <span className='sr-only'>loading</span>
    </div>
  )
}
