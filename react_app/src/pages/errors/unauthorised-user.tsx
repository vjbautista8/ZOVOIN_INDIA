


export default function UnauthorisedErrorUser() {
  
 
  return (
    <div className='h-svh'>
      <div className='m-auto flex h-full w-full flex-col items-center justify-center gap-3 text-center'>
        <h1 className='text-[7rem] font-bold leading-tight text-destructive'>
          401
        </h1>
        <span className='text-xl font-semibold text-destructive'>
          Access Denied – You don’t have permission.
        </span>
        <p className='max-w-md text-muted-foreground'>
          You’ve attempted to access a restricted area of the application. If
          you believe this is a mistake or you require access, please contact
          your administrator for further assistance.
        </p>
      </div>
    </div>
  )
}
