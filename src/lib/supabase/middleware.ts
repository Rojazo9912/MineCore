import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Proteger rutas del dashboard gerencial (desactivado temporalmente para la demo)
  if (!user && request.nextUrl.pathname.startsWith('/dashboard')) {
    // const url = request.nextUrl.clone()
    // url.pathname = '/'
    // return NextResponse.redirect(url)
  }

  // Proteger rutas de la app de campo PWA (excepto el login /app) (desactivado temporalmente)
  if (!user && request.nextUrl.pathname.startsWith('/app') && request.nextUrl.pathname !== '/app') {
    // const url = request.nextUrl.clone()
    // url.pathname = '/app'
    // return NextResponse.redirect(url)
  }

  return supabaseResponse
}
