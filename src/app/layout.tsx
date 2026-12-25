import type { Metadata } from 'next';
import { IBM_Plex_Mono, IBM_Plex_Sans_Arabic } from 'next/font/google';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import './globals.css';

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
});

const ibmMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'أكاديمية كود عريش | تعلم برمجة الويب عملياً — جامعة العريش',
    template: '%s | أكاديمية كود عريش',
  },
  description:
    'منصة تعليمية تفاعلية متكاملة لتعلّم HTML5 و CSS3 و JavaScript مع 18 فيديو استوديو HD، محرر Monaco (VS Code)، تحديات ذاتية التصحيح، اختبارات، صندوق وارد فوري، وشهادة رسمية — كلية الحاسبات والمعلومات، جامعة العريش.',
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='60' height='60' x='2' y='2' rx='12' fill='%2314171F' stroke='%23F5A623' stroke-width='4'/%3E%3Cpath d='M24 22 14 32l10 10M40 22l10 10-10 10M35 19l-6 26' fill='none' stroke='%23F5A623' stroke-width='4.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      data-theme="dark"
      suppressHydrationWarning
      className={`${ibmArabic.variable} ${ibmMono.variable}`}
    >
      <body className="min-h-screen antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
