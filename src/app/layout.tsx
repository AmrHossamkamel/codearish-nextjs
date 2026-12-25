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
    'المنصة التعليمية التفاعلية الرسمية لتعلّم برمجة الويب (HTML5 و CSS3 و JavaScript) — 18 درس فيديو عالي الجودة، معمل كود احترافي، تحديات عملية ذاتية التصحيح، اختبارات، وشهادات إتمام معتمدة بـ QR Code — كلية الحاسبات والمعلومات، جامعة العريش.',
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
