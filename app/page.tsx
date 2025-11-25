"use client"

import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/input'

export default function Page() {
  const router = useRouter()

  const handleOnClick = () => {
    router.push('/auth')
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-4xl">
      <p className='m-4'>Welcome to Qillly!</p>
      <Button onClick={handleOnClick}>
        Get Started
      </Button>
    </div>
  )
}
