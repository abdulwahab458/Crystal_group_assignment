import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE = "crystal_session";

async function readSession(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) return null;

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );
    if (
      typeof payload.userId !== "string" ||
      (payload.role !== "MANAGER" && payload.role !== "EMPLOYEE")
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      role: payload.role as "MANAGER" | "EMPLOYEE",
    };
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await readSession(request);

  const isAuthPage = pathname === "/login";
  const isManagerRoute = pathname.startsWith("/manager");
  const isEmployeeRoute = pathname.startsWith("/employee");
  const isProtected = isManagerRoute || isEmployeeRoute;

  if (isProtected && !session) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (isManagerRoute && session?.role !== "MANAGER") {
    const url = request.nextUrl.clone();
    url.pathname = session?.role === "EMPLOYEE" ? "/employee" : "/login";
    return NextResponse.redirect(url);
  }

  if (isEmployeeRoute && session?.role !== "EMPLOYEE") {
    const url = request.nextUrl.clone();
    url.pathname = session?.role === "MANAGER" ? "/manager" : "/login";
    return NextResponse.redirect(url);
  }

  if (isAuthPage && session) {
    const url = request.nextUrl.clone();
    url.pathname = session.role === "MANAGER" ? "/manager" : "/employee";
    return NextResponse.redirect(url);
  }

  if (pathname === "/" && session) {
    const url = request.nextUrl.clone();
    url.pathname = session.role === "MANAGER" ? "/manager" : "/employee";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/manager/:path*", "/employee/:path*"],
};
