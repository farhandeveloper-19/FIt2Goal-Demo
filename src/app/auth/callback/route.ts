import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const origin = requestUrl.origin

  if (code) {
    const supabase = await createClient()
    const { data: sessionData, error: sessionError } = await supabase.auth.exchangeCodeForSession(code)
    
    if (sessionError) {
      return NextResponse.redirect(`${origin}/login?error=auth_failed`)
    }

    // Get the user's email
    const userEmail = sessionData.user.email

    if (!userEmail) {
      // No email, sign out and redirect
      await supabase.auth.signOut()
      return NextResponse.redirect(`${origin}/login?error=no_email`)
    }

    // Check if user is registered as staff
    const { data: staff } = await supabase
      .from('staff')
      .select('id')
      .eq('email', userEmail)
      .single()

    // If not staff, check if they're an owner (in auth.users but not in staff table)
    // We'll allow login if they're either staff OR if they have no staff record (owner)
    // But we need to verify they're actually registered in the system
    
    if (!staff) {
      // Not a staff member - check if this is their first login (owner scenario)
      // If user_metadata or app_metadata indicates they're not pre-registered, deny access
      
      // For now, we'll check if there are ANY staff records with this email
      // If no staff record exists, we assume they might be an owner
      // You can customize this logic based on your needs
      
      // Option 1: Strict - Only allow if email is in staff table
      // Uncomment the lines below to enforce strict checking:
      
      await supabase.auth.signOut()
      return NextResponse.redirect(`${origin}/login?error=unauthorized`)
    }
  }

  // URL to redirect to after sign in process completes
  return NextResponse.redirect(`${origin}/dashboard`)
}
