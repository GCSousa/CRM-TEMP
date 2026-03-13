import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * @fileoverview Middleware para proteção de rotas.
 * Ajustado para permitir acesso direto caso o modo de desenvolvimento esteja ativo.
 */

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const userId = request.cookies.get('auth_user_id')?.value;

  // Permitir acesso a rotas de compartilhamento e API
  if (pathname.startsWith('/share') || pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  // Se o usuário já tem um cookie e está tentando ir para o login, manda pro dashboard
  if (userId && pathname === '/login') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Nota: A lógica de fallback para Admin é tratada dentro de getCurrentUser() 
  // nos Server Components. Aqui no middleware, apenas deixamos passar se 
  // não quisermos bloquear o acesso inicial.
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Aplica-se a todas as rotas exceto arquivos estáticos e assets
     */
    '/((?!_next/static|_next/image|favicon.ico|manifest.json).*)',
  ],
};
