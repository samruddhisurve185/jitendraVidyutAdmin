import { Suspense } from 'react';
import { Poppins } from 'next/font/google';
import { cn } from '@/lib/utils';
import { SettingsProvider } from '@/providers/settings-provider';
import { TooltipsProvider } from '@/providers/tooltips-provider';
import { Toaster } from '@/components/ui/sonner';
import '@/css/styles.css';
import '@/components/keenicons/assets/styles.css';
import { AuthProvider } from '@/providers/auth-provider';
import { BrandingProvider } from '@/providers/branding-provider';
import { I18nProvider } from '@/providers/i18n-provider';
import { ModulesProvider } from '@/providers/modules-provider';
import { QueryProvider } from '@/providers/query-provider';
import { SocketProvider } from '@/providers/socket-provider';
import { ThemeProvider } from '@/providers/theme-provider';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '900'],
});

export const metadata = {
  title: {
    template: '%s | Master',
    default: 'Master',
  },
  description:
    'Master also empowers studios and freelancers by onboarding them to connect directly with customers.',
  icons: {
    // icon: '/media/brand-logos/Icon_for_dark_bg.png',
  },
};

export default async function RootLayout({ children }) {
  return (
    <html className="h-full" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={cn(
          'antialiased flex h-full text-base text-foreground bg-background',
          poppins.className,
        )}
      >
        <QueryProvider>
          <BrandingProvider>
            <AuthProvider>
              <SocketProvider>
                <SettingsProvider>
                  <ThemeProvider>
                    <I18nProvider>
                      <TooltipsProvider>
                        {/* <ModulesProvider> */}
                        <Suspense>{children}</Suspense>
                        <Toaster />
                        {/* </ModulesProvider> */}
                      </TooltipsProvider>
                    </I18nProvider>
                  </ThemeProvider>
                </SettingsProvider>
              </SocketProvider>
            </AuthProvider>
          </BrandingProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
