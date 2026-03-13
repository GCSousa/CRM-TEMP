import type {Metadata, Viewport} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { sourceSansPro } from './fonts';
import { cn } from '@/lib/utils';
import { getAppearanceSettings } from './actions/settingsActions';
import { ThemeProvider } from '@/components/theme-provider';

export const metadata: Metadata = {
  title: 'Sales Forecast CRM',
  description: 'CRM para gestão de clientes, orçamentos e custos.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Sales CRM',
  },
};

export const viewport: Viewport = {
  themeColor: '#f97316',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const appearance = await getAppearanceSettings();

  const fontClass = appearance.fontFamily === 'serif' ? 'font-serif' : appearance.fontFamily === 'mono' ? 'font-mono' : 'font-sans';

  return (
    <html lang="pt-BR" suppressHydrationWarning className={cn(sourceSansPro.variable, fontClass)}>
      <head>
        <link rel="icon" href="https://picsum.photos/seed/salescrm/32/32" />
        <link rel="apple-touch-icon" href="https://picsum.photos/seed/salescrm/180/180" />
        {/* Injeção Dinâmica de Variáveis de Estilo */}
        <style dangerouslySetInnerHTML={{ __html: `
          :root {
            --primary: ${appearance.primaryColor};
            --ring: ${appearance.primaryColor};
            --radius: ${appearance.borderRadius};
          }
        `}} />
      </head>
      <body className={cn("font-body antialiased bg-background")}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
