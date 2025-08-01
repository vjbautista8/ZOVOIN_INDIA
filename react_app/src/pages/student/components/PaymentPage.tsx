import { CreditCard } from 'lucide-react'

export default function PaymentPage() {
  return (
    <div className='flex min-h-screen w-full items-center justify-center bg-muted'>
      <div className='flex w-full max-w-md flex-col items-center gap-6 rounded-2xl bg-white p-8 shadow-lg'>
        <div className='rounded-full bg-primary/10 p-4'>
          <CreditCard className='h-10 w-10 text-primary' />
        </div>
        <h1 className='text-2xl font-bold text-primary'>Course Payment</h1>
        <div className='w-full text-center'>
          <div className='mb-2 text-lg font-semibold'>Mastering Zoho CRM</div>
          <div className='mb-2 text-3xl font-bold text-green-600'>$49.00</div>
          <div className='text-sm text-muted-foreground'>
            Pay securely to unlock the full course.
          </div>
        </div>
        <button
          className='mt-4 w-full rounded-xl bg-primary py-3 text-lg font-semibold text-white shadow transition hover:bg-primary/90'
          onClick={() => alert('Payment processing...')}
        >
          Pay Now
        </button>
        {/* For real payment, integrate Stripe, PayPal, etc. */}
      </div>
    </div>
  )
}
