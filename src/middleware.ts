import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/utils/supabase/middleware'
import { createServerClient } from '@supabase/ssr'
import { PAGE_ACCESS } from '@/lib/pageAccess'

export async function middleware(request: NextRequest) {
  // First, update the session
  const response = await updateSession(request)
  
  // Get the pathname
  const pathname = request.nextUrl.pathname
  
  // Skip permission check for public routes
  const publicRoutes = ['/login', '/signup', '/']
  if (publicRoutes.includes(pathname)) {
    return response
  }
  
  // Skip permission check for non-dashboard routes
  if (!pathname.startsWith('/dashboard') && 
      !pathname.startsWith('/members') && 
      !pathname.startsWith('/staff') &&
      !pathname.startsWith('/plans') &&
      !pathname.startsWith('/subscriptions') &&
      !pathname.startsWith('/outlets') &&
      !pathname.startsWith('/pos') &&
      !pathname.startsWith('/finance') &&
      !pathname.startsWith('/settings')) {
    return response
  }
  
  // Create Supabase client
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value)
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )
  
  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    // Not logged in, redirect to login
    return NextResponse.redirect(new URL('/login', request.url))
  }
  
  // Check if user is staff
  const { data: staff } = await supabase
    .from('staff')
    .select('permissions')
    .eq('user_id', user.id)
    .single()
  
  // If not staff (owner/admin), allow access
  if (!staff) {
    return response
  }
  
  // Staff member - check permissions
  const staffPermissions = staff.permissions || []
  
  // Find the page config for the current path
  const pageConfig = Object.entries(PAGE_ACCESS).find(([path]) => 
    pathname === path || pathname.startsWith(path + '/')
  )
  
  if (pageConfig) {
    const [, config] = pageConfig
    const hasPermission = staffPermissions.includes(config.requiredPermission)
    
    if (!hasPermission) {
      // No permission, redirect to access denied or dashboard
      return NextResponse.redirect(new URL('/access-denied', request.url))
    }
  }
  
  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
