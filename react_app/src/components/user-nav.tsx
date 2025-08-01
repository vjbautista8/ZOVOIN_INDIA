import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/custom/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useTranslations } from 'use-intl'
import { useSelector } from 'react-redux'
import { RootState } from '@/store/store'

export function UserNav() {
  const t = useTranslations('userNav')
  const { CURRENT_USER, loading, CURRENT_USERNAME } = useSelector(
    (state: RootState) => state.zoho
  )
  if (loading && !CURRENT_USER && !CURRENT_USERNAME) {
    return <span>Loading..</span>
  }
  const userName = CURRENT_USERNAME?.result || '';
  

 

  
  const userInitials: string = userName ? userName.split(' ').map((name: string) => name[0]).join('') : 'UN';
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' className='relative h-8 w-8 rounded-full'>
          <Avatar className='h-8 w-8'>
            <AvatarImage
              src='https://scontent.fmnl7-2.fna.fbcdn.net/v/t39.30808-6/479905237_2626940784156859_4327316092877504763_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=a5f93a&_nc_eui2=AeHxhriVabBY4zt_25vTbVs6lrGiUnEfCKCWsaJScR8IoO3UB5MJwhFY19aUWDLSKcfs0SzUf-FvQCfVVMaCOeKy&_nc_ohc=IBfE5G0wKO4Q7kNvwEq0yg2&_nc_oc=Adn8m90gltEi1hsHfgXcVXNVcFYzzwZ4RCf3cps23BzxWpsVsGHPZU0KoDa3jhChmSc&_nc_zt=23&_nc_ht=scontent.fmnl7-2.fna&_nc_gid=Cy6X_t7Yx_xZC1c_ALutGg&oh=00_AfSX5HTRXnAr7rz0jdGJ9XSbt0A6mjogRNcCakR97ATnsA&oe=688FBB85'
              alt='@shadcn'
            />
            <AvatarFallback>{userInitials}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-56' align='end' forceMount>
        <DropdownMenuLabel className='font-normal'>
          <div className='flex flex-col space-y-1'>
            <p className='text-sm font-medium leading-none'>{userName || ''}</p>
            <p className='text-xs leading-none text-muted-foreground'>
              {CURRENT_USER?.loginUser || 'No email'}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            {t('profile')}
            <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            {t('billing')}
            <DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            {t('settings')}
            <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>{t('new_team')}</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          {t('log_out')}
          <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
