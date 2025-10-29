import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Lista de rutas públicas (puedes agregar más si lo necesitas)
const PUBLIC_PATHS = [
  '/',
  '/api/auth',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Permitir acceso a rutas públicas
  if (PUBLIC_PATHS.some(path => pathname === path || pathname.startsWith(path + '/'))) {
    return NextResponse.next();
  }

  // Verificar si existe el token de autenticación
  const token = request.cookies.get('authToken');

  if (!token) {
    // Redirigir al login si no está autenticado
    const loginUrl = new URL('/', request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Validar el token JWT (solo formato, no firma, porque Next.js middleware no puede acceder a process.env)
  try {
    const jwt = token.value || token.toString();
    const payload = JSON.parse(Buffer.from(jwt.split('.')[1], 'base64').toString());
    // Verificar expiración
    if (payload.exp && Date.now() / 1000 > payload.exp) {
      // Token expirado, borrar cookie y redirigir
      const response = NextResponse.redirect(new URL('/', request.url));
      response.cookies.set('authToken', '', { path: '/', maxAge: 0 });
      return response;
    }
  } catch {
    // Token inválido, borrar cookie y redirigir
    const response = NextResponse.redirect(new URL('/', request.url));
    response.cookies.set('authToken', '', { path: '/', maxAge: 0 });
    return response;
  }

  // Si está autenticado y el token es válido, permitir acceso
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next|static|favicon.ico|logo.png|perfil.jpg|vercel.svg|window.svg|globe.svg|file.svg|images).*)'],
};
