import type { Metadata } from 'next';
import './globals.css';
import { siteUrl } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'PAW ROOM | อาหารและของใช้สำหรับสัตว์เลี้ยง',
  description: 'แคตตาล็อกอาหาร ขนม และของใช้สำหรับสัตว์เลี้ยงของ PAW ROOM จังหวัดอุบลราชธานี',
  openGraph: {
    title: 'PAW ROOM | ของที่น้องใช้ทุกวัน',
    description: 'เลือกอาหาร ขนม และของใช้สัตว์เลี้ยงจากแคตตาล็อกของ PAW ROOM',
    url: siteUrl,
    siteName: 'PAW ROOM',
    images: [{ url: '/og-paw-room.svg', width: 1200, height: 630, alt: 'PAW ROOM อาหารและของใช้สำหรับสัตว์เลี้ยง' }],
    type: 'website',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
