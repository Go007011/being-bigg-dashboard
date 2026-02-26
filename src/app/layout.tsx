import '../styles/globals.css';
import '../styles/theme.css';
import { ClerkProvider } from '@clerk/nextjs';
import { ActiveThemeProvider } from '@/components/themes/active-theme';

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang='en' suppressHydrationWarning>
        <body suppressHydrationWarning>
          <ActiveThemeProvider>{children}</ActiveThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
