import type { Metadata } from 'next';
import { Sarabun } from 'next/font/google';
import './globals.css';

const sarabun = Sarabun({
  subsets: ['thai', 'latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'Smart E-Office | CYDOT TRANG',
  description: 'ศูนย์อำนวยการประสานงานป้องกันและแก้ไขปัญหายาเสพติดภาคเยาวชน จังหวัดตรัง',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className={`${sarabun.className} bg-slate-100 text-slate-900`}>
        {children}
      </body>
    </html>
  );
}