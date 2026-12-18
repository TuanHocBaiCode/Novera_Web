'use client'

import DecorServicePage from '@/components/decor-service-page'
import { useStore } from '@/lib/store'

export default function TrangTriGiaTienPage() {
  const { siteContent } = useStore()
  const packages = siteContent.decorGiaTien
  const heroImage = packages[0]?.image || '/images/gia-tien.jpg'

  return (
    <DecorServicePage
      eyebrow="Dịch Vụ Cưới Hỏi Trọn Gói • NOVERA Decor"
      title="Trang Trí Gia Tiên Sang Trọng & Ấm Cúng"
      subtitle="Thiết kế và thi công không gian lễ ăn hỏi, lễ vu quy, lễ thành hôn tại tư gia với phông lụa mềm mại, hoa tươi / hoa lụa cao cấp và nghi lễ chuẩn mực, sáng đẹp từng góc chụp."
      heroImage={heroImage}
      serviceLabel="Trang trí Gia Tiên"
      packages={packages}
      tones={[
        { name: 'Trắng Kem – Vàng Champagne', swatch: '#E8D5B5' },
        { name: 'Đỏ Nhung Truyền Thống', swatch: '#8C1D2C' },
        { name: 'Hồng Phấn Pastel', swatch: '#EBC7C3' },
        { name: 'Xanh Ngọc – Sen Trắng', swatch: '#B8D4C8' },
      ]}
      otherLinks={[
        { label: 'Trang trí Sự Kiện', href: '/trang-tri-su-kien' },
        { label: 'Makeup • Concept • Ngoại cảnh', href: '/dich-vu' },
        { label: 'Thuê Áo Dài & Áo Cưới', href: '/san-pham' },
      ]}
    />
  )
}
