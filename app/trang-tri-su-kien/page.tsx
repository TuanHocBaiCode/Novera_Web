'use client'

import DecorServicePage from '@/components/decor-service-page'
import { useStore } from '@/lib/store'

export default function TrangTriSuKienPage() {
  const { siteContent } = useStore()
  const packages = siteContent.decorSuKien
  const heroImage = packages[0]?.image || '/images/su-kien.jpg'

  return (
    <DecorServicePage
      eyebrow="Event & Wedding Styling • NOVERA Decor"
      title="Trang Trí Sự Kiện & Tiệc Cưới Đẳng Cấp"
      subtitle="Kiến tạo không gian tiệc cưới nhà hàng/ngoài trời, sinh nhật, thôi nôi, khai trương và gala doanh nghiệp với concept sáng tạo, ánh sáng nghệ thuật và thi công đúng tiến độ."
      heroImage={heroImage}
      serviceLabel="Trang trí Sự Kiện"
      packages={packages}
      tones={[
        { name: 'Ngọc Trai – Ánh Kim', swatch: '#EFE4D2' },
        { name: 'Blush Rose Lãng Mạn', swatch: '#E8C5C1' },
        { name: 'Trắng Xanh Khu Vườn', swatch: '#C7DCCB' },
        { name: 'Đỏ Rượu Vang Sang Trọng', swatch: '#7A1824' },
      ]}
      otherLinks={[
        { label: 'Trang trí Gia Tiên', href: '/trang-tri-gia-tien' },
        { label: 'Makeup • Concept • Ngoại cảnh', href: '/dich-vu' },
        { label: 'Đầm Dạ Hội & Vest Sự Kiện', href: '/san-pham' },
      ]}
    />
  )
}
