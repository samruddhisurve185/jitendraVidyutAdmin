import { NextResponse } from 'next/server';

export function middleware(request) {
  // Get the pathname from the request URL
  const { pathname } = request.nextUrl;

  // Skip middleware for static files and assets
  if (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/api/') ||
    pathname.startsWith('/static/') ||
    pathname.startsWith('/public/') ||
    pathname.startsWith('/media/') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.includes('.') && !pathname.endsWith('.html') // Skip files with extensions except HTML
  ) {
    return NextResponse.next();
  }

  // Define public routes that don't require authentication
  const publicRoutes = [
    '/signin',
    '/signup',
    '/verify-email',
    '/reset-password',
    '/change-password',
    '/delete-user-profile',
    '/delete-partner-profile'
  ];

  // Check if the current path is a public route
  const isPublicRoute = publicRoutes.some(route => pathname === route || pathname.startsWith(route + '/'));

  // If it's a public route, allow access
  if (isPublicRoute) {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     * - media files
     * - API routes
     */
    '/((?!_next/static|_next/image|_next/webpack-hmr|favicon.ico|public/|media/|api/).*)',
  ],
};
