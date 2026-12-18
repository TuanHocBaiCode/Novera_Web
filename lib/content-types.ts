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

export interface DecorPackage {
  id: string
  name: string
  tag: string
  priceFrom: string
  summary: string
  highlights: string[]
  image: string
  featured?: boolean
}

export interface SiteContent {
  brand: BrandSettings
  heroSlides: HeroSlide[]
  categories: CategoryInfo[]
  products: Product[]
  promoCodes: PromoCodeItem[]
  studioServices: StudioService[]
  testimonials: TestimonialItem[]
  decorGiaTien: DecorPackage[]
  decorSuKien: DecorPackage[]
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
  decorGiaTien: [
    {
      id: 'gt-tieu-chuan',
      name: 'Gói Gia Tiên Thanh Lịch',
      tag: 'Hoa lụa cao cấp',
      priceFrom: 'Từ 4.900.000đ',
      summary:
        'Phông lụa xếp nếp tông trắng kem – vàng champagne hoặc đỏ son truyền thống, gọn gàng, sáng không gian nhà phố.',
      highlights: [
        'Phông nền gia tiên + chữ Hỷ nghệ thuật & tên cô dâu chú rể',
        'Bàn thờ gia tiên phủ khăn ren, bộ lư đồng & bình hoa sen/hồng cao cấp',
        'Bàn hai họ dài 2.4m – 3.6m kèm 12 ghế Tiffany thắt nơ lụa',
        'Bộ ấm tách trà sứ viền vàng + bảng Welcome đặt cổng',
      ],
      image: '/images/gia-tien.jpg',
    },
    {
      id: 'gt-cao-cap',
      name: 'Gói Gia Tiên Hoàng Kim',
      tag: 'Bán chạy nhất',
      priceFrom: 'Từ 8.500.000đ',
      featured: true,
      summary:
        'Kết hợp hoa lụa nhập khẩu & hoa tươi điểm nhấn, kiến tạo không gian lễ ăn hỏi – vu quy sang trọng, lên hình rạng rỡ.',
      highlights: [
        'Cổng hoa vòm thiết kế riêng đồng bộ tông màu trong nhà',
        'Phông gia tiên 3D khung vòm ánh vàng & rèm voan rủ mềm mại',
        'Bàn hai họ 12–16 khách + hoa để bàn tươi & nước suối in tên riêng',
        'Đôn đặt 6–8 mâm quả lễ vật & đội ngũ thi công – tháo dỡ trọn gói',
      ],
      image: '/images/gia-tien.jpg',
    },
    {
      id: 'gt-luxury',
      name: 'Gói Gia Tiên Hoa Tươi Độc Bản',
      tag: '100% Hoa tươi • Thiết kế riêng',
      priceFrom: 'Từ 15.900.000đ',
      summary:
        'Thiết kế 3D riêng theo kiến trúc tư gia với 100% hoa tươi nhập khẩu (hoa hồng Ecuador, lan hồ điệp, sen trắng).',
      highlights: [
        'Lên bản vẽ phối cảnh 3D duyệt trước ngày lễ',
        'Cổng hoa tươi thiết kế nghệ thuật & lối đi trải thảm kem',
        'Toàn bộ hoa bàn thờ, hoa bàn họ và trụ hoa dùng hoa tươi 100%',
        'Tặng 01 bó hoa cầm tay cô dâu + hoa cài áo chú rể đồng điệu',
      ],
      image: '/images/gia-tien.jpg',
    },
  ],
  decorSuKien: [
    {
      id: 'sk-tiec-cuoi',
      name: 'Trang Trí Tiệc Cưới & Sân Khấu',
      tag: 'Nhà hàng • Ngoài trời',
      priceFrom: 'Từ 12.000.000đ',
      featured: true,
      summary:
        'Biến hóa không gian tiệc cưới thành khu vườn ánh sáng với backdrop chụp ảnh, bàn gallery và lối đi sân khấu lãng mạn.',
      highlights: [
        'Backdrop chụp ảnh check-in kích thước lớn (4m – 6m) kết hoa nghệ thuật',
        'Bàn Gallery trưng bày ảnh cưới, nến thủy tinh & khung ảnh mạ vàng',
        'Lối đi sân khấu với trụ hoa + ánh sáng ấm áp',
        'Thiết kế bảng tên tiệc, sơ đồ bàn & thiệp menu đồng bộ',
      ],
      image: '/images/su-kien.jpg',
    },
    {
      id: 'sk-sinh-nhat',
      name: 'Trang Trí Sinh Nhật • Thôi Nôi • Kỷ Niệm',
      tag: 'Concept riêng',
      priceFrom: 'Từ 3.500.000đ',
      summary:
        'Concept tinh tế từ tiệc sinh nhật ấm cúng, thôi nôi cho bé đến tiệc kỷ niệm ngày cưới theo bảng màu tươi sáng hiện đại.',
      highlights: [
        'Backdrop thiết kế theo chủ đề riêng & bóng nghệ thuật pastel/chrome',
        'Bàn tiệc bánh kem, kệ trưng bày ảnh & phụ kiện decor cao cấp',
        'Đèn LED chữ nổi tạo điểm nhấn chụp hình buổi tối',
        'Hỗ trợ kết hợp gói chụp ảnh & quay video phóng sự NOVERA Studio',
      ],
      image: '/images/su-kien.jpg',
    },
    {
      id: 'sk-doanh-nghiep',
      name: 'Trang Trí Khai Trương • Gala • Hội Nghị',
      tag: 'Doanh nghiệp • Thương hiệu',
      priceFrom: 'Từ 6.800.000đ',
      summary:
        'Thi công backdrop sự kiện chuyên nghiệp, cổng hoa khai trương, khu vực photobooth chuẩn nhận diện thương hiệu.',
      highlights: [
        'Thiết kế & in ấn backdrop, standee, bảng check-in đúng màu thương hiệu',
        'Cổng hoa / kệ hoa chúc mừng sang trọng & thảm đỏ sự kiện',
        'Bố trí bàn tiếp tân, khu vực tea-break và sân khấu phát biểu',
        'Thi công đúng tiến độ, hỗ trợ xuất hóa đơn & điều phối hiện trường',
      ],
      image: '/images/su-kien.jpg',
    },
  ],
}
