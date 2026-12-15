import {
  BRAND,
  CATEGORIES,
  CategoryInfo,
  PRODUCTS,
  Product,
  PROMO_CODES,
  STUDIO_SERVICES,
  StudioService,
  TESTIMONIALS,
} from '@/lib/data'

export interface HeroSlide {
  id: string
  eyebrow: string
  title: string
  subtitle: string
  image: string
  ctaPrimaryLabel: string
  ctaPrimaryHref: string
  ctaSecondaryLabel: string
  ctaSecondaryHref: string
}

export interface PromoCodeItem {
  code: string
  percent: number
  label: string
  active: boolean
}

export interface TestimonialItem {
  id: string
  name: string
  role: string
  quote: string
}

export interface BrandSettings {
  name: string
  tagline: string
  servicesText: string
  promoText: string
  hotline: string
  zaloUrl: string
  address: string
  hours: string
  email: string
  manifestoEyebrow: string
  manifestoTitle: string
  manifestoDescription: string
  posterImage: string
  bankId: string
  bankAccountNo: string
  bankAccountName: string
  depositPercent: number
  telegramBotToken?: string
  telegramChatId?: string
}

export interface SiteContent {
  brand: BrandSettings
  heroSlides: HeroSlide[]
  categories: CategoryInfo[]
  products: Product[]
  promoCodes: PromoCodeItem[]
  studioServices: StudioService[]
  testimonials: TestimonialItem[]
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brand: {
    name: BRAND.name,
    tagline: BRAND.tagline,
    servicesText: BRAND.servicesText,
    promoText: BRAND.promoText,
    hotline: BRAND.hotline,
    zaloUrl: BRAND.zaloHref,
    address: BRAND.address,
    hours: BRAND.hours,
    email: BRAND.email,
    manifestoEyebrow: 'Tuyên ngôn thời trang NOVERA',
    manifestoTitle:
      '“Mỗi bộ trang phục là một tác phẩm ánh sáng — được cắt may tỉ mỉ để tôn vinh khí chất riêng của bạn.”',
    manifestoDescription:
      'Tại NOVERA Designer Fashion, chúng tôi kết hợp kỹ thuật dựng phom cao cấp, chất liệu tuyển chọn và cảm hứng văn hóa bản địa Lâm Đồng để mang đến trải nghiệm May • Bán • Cho thuê cùng dịch vụ Makeup – Concept – Ngoại cảnh trọn vẹn.',
    posterImage: '/images/novera-poster.jpg',
    bankId: 'MB',
    bankAccountNo: '0879557788',
    bankAccountName: 'NOVERA DESIGNER FASHION',
    depositPercent: 30,
    telegramBotToken: '',
    telegramChatId: '',
  },
  heroSlides: [
    {
      id: 'slide-1',
      eyebrow: 'BỘ SƯU TẬP 2026 • MAY • BÁN • CHO THUÊ',
      title: 'Vẻ Đẹp Tinh Khôi Trong Từng Đường May',
      subtitle:
        'Áo cưới ren Pháp, Áo dài thêu thủ công và Đầm thiết kế độc bản — tôn vinh khí chất rạng ngời trong ngày trọng đại của bạn.',
      image: '/images/ao-cuoi.jpg',
      ctaPrimaryLabel: 'Khám phá bộ sưu tập',
      ctaPrimaryHref: '/san-pham',
      ctaSecondaryLabel: 'Đặt lịch thử váy',
      ctaSecondaryHref: '/atelier',
    },
    {
      id: 'slide-2',
      eyebrow: 'DI SẢN & ĐƯƠNG ĐẠI • ĐỒ THỔ CẨM CAO CẤP',
      title: 'Bản Sắc Cao Nguyên Trong Ngôn Ngữ Couture',
      subtitle:
        'Dòng trang phục thổ cẩm cách tân tinh xảo kết hợp nghệ thuật dệt tay Tây Nguyên – Lâm Đồng và phom dáng sang trọng.',
      image: '/images/do-tho-cam.jpg',
      ctaPrimaryLabel: 'Xem Đồ Thổ Cẩm',
      ctaPrimaryHref: '/san-pham?danh-muc=do-tho-cam',
      ctaSecondaryLabel: 'Chụp Concept & Ngoại cảnh',
      ctaSecondaryHref: '/dich-vu',
    },
    {
      id: 'slide-3',
      eyebrow: 'ÁO DÀI CƯỚI & VEST CHÚ RỂ ĐỒNG ĐIỆU',
      title: 'Dấu Ấn Hoàng Gia Cho Khoảnh Khắc Trọn Vẹn',
      subtitle:
        'Từ Vest chú rể dựng phom chuẩn Ý đến Áo dài phượng hoàng đỏ nhung — trọn gói trang phục, Makeup, Concept và Ngoại cảnh.',
      image: '/images/ao-dai.jpg',
      ctaPrimaryLabel: 'Xem Áo Dài & Vest',
      ctaPrimaryHref: '/san-pham?danh-muc=ao-dai',
      ctaSecondaryLabel: 'Nhận mã giảm 10% – 30%',
      ctaSecondaryHref: '#uu-dai',
    },
  ],
  categories: CATEGORIES,
  products: PRODUCTS,
  promoCodes: Object.entries(PROMO_CODES).map(([code, info]) => ({
    code,
    percent: info.percent,
    label: info.label,
    active: true,
  })),
  studioServices: STUDIO_SERVICES,
  testimonials: TESTIMONIALS.map((t, i) => ({
    id: `testi-${i + 1}`,
    ...t,
  })),
}
