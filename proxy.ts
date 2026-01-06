import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Public routes that don't require authentication
    const publicRoutes = ["/"];
    const isPublicRoute = publicRoutes.includes(pathname);

    // Get auth token from cookies
    const authToken = request.cookies.get("auth_token")?.value;

    // If user is not authenticated and trying to access protected route
    if (!authToken && !isPublicRoute) {
        const loginUrl = new URL("/", request.url);
        return NextResponse.redirect(loginUrl);
    }

    // If user is authenticated and trying to access login page, redirect to dashboard
    if (authToken && pathname === "/") {
        const dashboardUrl = new URL("/dashboard-keuangan", request.url);
        return NextResponse.redirect(dashboardUrl);
    }

    return NextResponse.next();
}

// Configure which routes to run middleware on
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public folder files
         */
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    ],
};
