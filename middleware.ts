// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function middleware(request: NextRequest) {

  const { pathname, searchParams } = request.nextUrl

  const code = request.nextUrl.searchParams.get('code')

    const supabase = await createClient()
    const session = await supabase.auth.getSession();

    if (pathname.includes('profile/reset-password')) {

      if (!code) {
        return NextResponse.redirect('http://localhost:3000/home/profile');
      }

    }else{

      if(!(session.data.session?.user.aud == "authenticated" && session.data.session?.user.email_confirmed_at != null)){
        return NextResponse.redirect('http://localhost:3000/auth');
      }

    }

  return NextResponse.next()
}

export const config = {
  matcher: '/home/:path*',
}