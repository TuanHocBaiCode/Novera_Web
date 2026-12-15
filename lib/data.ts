export type CategoryId =
  | 'vest'
  | 'ao-cuoi'
  | 'ao-dai'
  | 'do-thiet-ke'
  | 'do-tho-cam'

export type OrderMode = 'buy' | 'rent'

export interface CategoryInfo {
  id: CategoryId
  name: string
  subtitle: string
  description: string
  image: string
  startingRent: number
  countLabel: string
}

export interface Product {
  id: string
  code: string
  name: string
  category: CategoryId
  categoryName: string
  buyPrice: number
  rentPrice: number
  badge?: string
  image: string
  gallery: string[]
  colors: string[]
  sizes: string[]
  material: string
  craftsmanship: string
  description: string
  featured?: boolean
  supportsTailoring: boolean
}

export interface StudioService {
  id: string
  name: string
  tag: string
  priceFrom: string
  duration: string
  summary: string
  highlights: string[]
  image: string
}

export const BRAND = {
  name: 'NOVERA',
  tagline: 'DESIGNER FASHION',
  servicesText: 'MAY • BÁN • CHO THUÊ',
  promoText: 'MÃ GIẢM 10% – 30%',
  hotline: '0879.55.77.88',
  hotlineHref: 'tel:0879557788',
  zaloHref: 'https://zalo.me/0879557788',
  address: '282, Tôn Đức Thắng, phường Bắc Gia Nghĩa, Lâm Đồng',
  hours: '08:00 – 21:00 (Mở cửa tất cả các ngày trong tuần)',
  email: 'atelier@novera.vn',
}

export const PROMO_CODES: Record<string, { percent: number; label: string }> = {
  NOVERA10: { percent: 10, label: 'Giảm 10% khách hàng mới' },
  NOVERA20: { percent: 20, label: 'Giảm 20% đặt lịch sớm' },
  NOVERA30: { percent: 30, label: 'Giảm 30% combo Cưới & Studio' },
}

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'ao-cuoi',
    name: 'Áo Cưới',
    subtitle: 'Bridal Couture',
    description:
      'Váy cưới công chúa tùng xòe, dáng đuôi cá tôn eo và ren Pháp đính kết thủ công tinh xảo.',
    image: '/images/ao-cuoi.jpg',
    startingRent: 3500000,
    countLabel: '24+ thiết kế',
  },
  {
    id: 'ao-dai',
    name: 'Áo Dài',
    subtitle: 'Heritage Silk',
    description:
      'Áo dài cưới, áo dài ăn hỏi, áo dài bà sui thêu phượng – hoa sen và đính pha lê thủ công.',
    image: '/images/ao-dai.jpg',
    startingRent: 1200000,
    countLabel: '30+ thiết kế',
  },
  {
    id: 'vest',
    name: 'Vest',
    subtitle: 'Bespoke Tailoring',
    description:
      'Vest chú rể, vest doanh nhân dựng phom chuẩn Ý, chất liệu len cao cấp và đường cắt sắc nét.',
    image: '/images/vest.jpg',
    startingRent: 950000,
    countLabel: '18+ thiết kế',
  },
  {
    id: 'do-thiet-ke',
    name: 'Đồ Thiết Kế',
    subtitle: 'Evening & Atelier',
    description:
      'Đầm dạ hội, váy dự tiệc và trang phục thiết kế độc bản giúp tỏa sáng trong mọi sự kiện.',
    image: '/images/do-thiet-ke.jpg',
    startingRent: 850000,
    countLabel: '28+ thiết kế',
  },
  {
    id: 'do-tho-cam',
    name: 'Đồ Thổ Cẩm',
    subtitle: 'Highland Artisan',
    description:
      'Trang phục thổ cẩm cách tân cao cấp tôn vinh hoa văn bản địa Tây Nguyên – Lâm Đồng.',
    image: '/images/do-tho-cam.jpg',
    startingRent: 1100000,
    countLabel: '16+ thiết kế',
  },
]

export const PRODUCTS: Product[] = [
  {
    id: 'ao-cuoi-ngoc-trai-aurelia',
    code: 'NV-AC01',
    name: 'Áo Cưới Công Chúa Aurelia Ren Pháp',
    category: 'ao-cuoi',
    categoryName: 'Áo Cưới',
    buyPrice: 28500000,
    rentPrice: 6500000,
    badge: 'Best Seller',
    image: '/images/ao-cuoi.jpg',
    gallery: ['/images/ao-cuoi.jpg', '/images/do-thiet-ke.jpg'],
    colors: ['Trắng Ngọc Trai', 'Kem Champagne'],
    sizes: ['XS', 'S', 'M', 'L', 'May đo'],
    material: 'Ren Chantilly Pháp, voan tơ tằm 7 lớp, pha lê Swarovski',
    craftsmanship: '120 giờ đính kết thủ công tại Atelier NOVERA',
    description:
      'Thiết kế trễ vai thanh thoát kết hợp phần corset siết eo chuẩn mực và chân váy xòe bồng bềnh bắt sáng tự nhiên trong không gian tiệc cưới.',
    featured: true,
    supportsTailoring: true,
  },
  {
    id: 'ao-cuoi-duoi-ca-celeste',
    code: 'NV-AC02',
    name: 'Áo Cưới Đuôi Cá Celeste Satin Lụa',
    category: 'ao-cuoi',
    categoryName: 'Áo Cưới',
    buyPrice: 24900000,
    rentPrice: 5200000,
    badge: 'Mới 2026',
    image: '/images/do-thiet-ke.jpg',
    gallery: ['/images/do-thiet-ke.jpg', '/images/ao-cuoi.jpg'],
    colors: ['Trắng Ngà', 'Bạc Ánh Trai'],
    sizes: ['XS', 'S', 'M', 'L', 'May đo'],
    material: 'Lụa Mikado cao cấp, ren thêu nổi 3D',
    craftsmanship: 'Cắt rập 3D ôm dáng tôn đường cong tự nhiên',
    description:
      'Phom đuôi cá tối giản sang trọng với tà rời linh hoạt, dễ dàng biến hóa từ nghi lễ trang trọng sang tiệc tối hiện đại.',
    featured: true,
    supportsTailoring: true,
  },
  {
    id: 'ao-dai-phuong-hoang-son-son',
    code: 'NV-AD01',
    name: 'Áo Dài Cưới Phượng Hoàng Son Đỏ',
    category: 'ao-dai',
    categoryName: 'Áo Dài',
    buyPrice: 12800000,
    rentPrice: 2900000,
    badge: 'Signature',
    image: '/images/ao-dai.jpg',
    gallery: ['/images/ao-dai.jpg', '/images/ao-cuoi.jpg'],
    colors: ['Đỏ Nhung Hoàng Gia', 'Đỏ Son Tươi'],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'May đo'],
    material: 'Lụa tơ tằm Bảo Lộc phối nhung tuyết, chỉ kim tuyến vàng',
    craftsmanship: 'Thêu tay họa tiết song phượng và hoa sen nổi',
    description:
      'Tác phẩm áo dài cưới mang sắc đỏ nhung quyền quý, từng đường kim tuyến ánh vàng tôn lên nét duyên dáng truyền thống và hiện đại.',
    featured: true,
    supportsTailoring: true,
  },
  {
    id: 'ao-dai-sen-ngoc-ivory',
    code: 'NV-AD02',
    name: 'Áo Dài Ăn Hỏi Sen Ngọc Trắng Kem',
    category: 'ao-dai',
    categoryName: 'Áo Dài',
    buyPrice: 8900000,
    rentPrice: 1950000,
    image: '/images/ao-dai.jpg',
    gallery: ['/images/ao-dai.jpg'],
    colors: ['Trắng Kem', 'Hồng Phấn'],
    sizes: ['S', 'M', 'L', 'May đo'],
    material: 'Lụa tơ tằm 4 tà, ngọc trai nước ngọt',
    craftsmanship: 'Đính kết cườm Nhật và ngọc trai dọc thân áo',
    description:
      'Phom áo dài 4 tà bay bổng, gam màu trắng kem sáng da, phù hợp cho lễ ăn hỏi, chụp hình concept và dự tiệc trang trọng.',
    supportsTailoring: true,
  },
  {
    id: 'vest-chu-re-burgundy-royal',
    code: 'NV-VS01',
    name: 'Vest Chú Rể 3 Mảnh Royal Burgundy',
    category: 'vest',
    categoryName: 'Vest',
    buyPrice: 9800000,
    rentPrice: 1850000,
    badge: 'Best Seller',
    image: '/images/vest.jpg',
    gallery: ['/images/vest.jpg'],
    colors: ['Đỏ Rượu Vang', 'Đen Tuyền', 'Kem Sữa'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL', 'May đo'],
    material: 'Len Super 130s nhập khẩu, lót lụa Bemberg thoáng mát',
    craftsmanship: 'Dựng canh tóc thủ công (Half-Canvas) chuẩn phom vai',
    description:
      'Bộ vest 3 mảnh sắc đỏ rượu vang quý phái kết hợp gile và nơ đồng điệu, mang lại diện mạo lịch lãm và nổi bật cạnh cô dâu.',
    featured: true,
    supportsTailoring: true,
  },
  {
    id: 'vest-ivory-gentleman',
    code: 'NV-VS02',
    name: 'Vest Tuxedo Kem Sữa Gentleman',
    category: 'vest',
    categoryName: 'Vest',
    buyPrice: 10500000,
    rentPrice: 2100000,
    badge: 'Mới 2026',
    image: '/images/vest.jpg',
    gallery: ['/images/vest.jpg'],
    colors: ['Kem Sữa', 'Xám Bạc'],
    sizes: ['S', 'M', 'L', 'XL', 'May đo'],
    material: 'Wool pha lụa Ý, ve áo satin bóng nhẹ',
    craftsmanship: 'May đo theo số đo từng vai, ngực và độ xuôi lưng',
    description:
      'Sắc kem sáng thời thượng cho tiệc cưới ngoài trời, chụp ảnh ngoại cảnh và các buổi dạ tiệc sang trọng.',
    supportsTailoring: true,
  },
  {
    id: 'dam-da-hoi-champagne-lumiere',
    code: 'NV-TK01',
    name: 'Đầm Dạ Hội Lumière Lụa Champagne',
    category: 'do-thiet-ke',
    categoryName: 'Đồ Thiết Kế',
    buyPrice: 11200000,
    rentPrice: 2400000,
    badge: 'Limited',
    image: '/images/do-thiet-ke.jpg',
    gallery: ['/images/do-thiet-ke.jpg', '/images/ao-cuoi.jpg'],
    colors: ['Vàng Champagne', 'Trắng Ngọc Trai'],
    sizes: ['XS', 'S', 'M', 'L', 'May đo'],
    material: 'Lụa satin ánh ngọc, xếp ly thủ công trên ma-nơ-canh',
    craftsmanship: 'Kỹ thuật draping thủ công tạo nếp đổ mềm mại',
    description:
      'Thiết kế đầm dạ hội cúp ngực xếp nếp tinh tế tôn xương quai xanh và vòng eo thon gọn, lý tưởng cho tiệc gala, đám cưới và thảm đỏ.',
    featured: true,
    supportsTailoring: true,
  },
  {
    id: 'dam-thiet-ke-pearl-drape',
    code: 'NV-TK02',
    name: 'Váy Thiết Kế Dự Tiệc Pearl Drape',
    category: 'do-thiet-ke',
    categoryName: 'Đồ Thiết Kế',
    buyPrice: 6800000,
    rentPrice: 1450000,
    image: '/images/do-thiet-ke.jpg',
    gallery: ['/images/do-thiet-ke.jpg'],
    colors: ['Kem Sáng', 'Hồng Phấn'],
    sizes: ['S', 'M', 'L', 'May đo'],
    material: 'Crepe lụa mềm không nhăn, nút bọc thủ công',
    craftsmanship: 'Đường may giấu chỉ hoàn thiện tỉ mỉ mặt trong',
    description:
      'Phom dáng thanh lịch, nhẹ nhàng và che khuyết điểm khéo léo, phù hợp tiệc cưới, sự kiện doanh nhân và chụp ảnh chân dung.',
    supportsTailoring: true,
  },
  {
    id: 'do-tho-cam-cao-nguyen-hoang-kim',
    code: 'NV-TC01',
    name: 'Váy Thổ Cẩm Cao Nguyên Hoàng Kim',
    category: 'do-tho-cam',
    categoryName: 'Đồ Thổ Cẩm',
    buyPrice: 14500000,
    rentPrice: 3200000,
    badge: 'Độc Bản',
    image: '/images/do-tho-cam.jpg',
    gallery: ['/images/do-tho-cam.jpg'],
    colors: ['Kem Vàng Thổ Cẩm', 'Trắng Đỏ Truyền Thống'],
    sizes: ['XS', 'S', 'M', 'L', 'May đo'],
    material: 'Thổ cẩm dệt tay nghệ nhân Tây Nguyên phối lụa tơ tằm',
    craftsmanship: 'Ghép hoa văn đối xứng thủ công kèm mấn đội đầu đồng bộ',
    description:
      'Sự giao thoa giữa di sản dệt thổ cẩm Lâm Đồng – Tây Nguyên và kỹ thuật cắt may haute couture, tôn vinh vẻ đẹp kiêu sa đầy bản sắc.',
    featured: true,
    supportsTailoring: true,
  },
  {
    id: 'do-tho-cam-cap-doi-lam-dong',
    code: 'NV-TC02',
    name: 'Set Thổ Cẩm Thiết Kế Lễ Hội & Cưới',
    category: 'do-tho-cam',
    categoryName: 'Đồ Thổ Cẩm',
    buyPrice: 16200000,
    rentPrice: 3600000,
    badge: 'Mới 2026',
    image: '/images/do-tho-cam.jpg',
    gallery: ['/images/do-tho-cam.jpg', '/images/vest.jpg'],
    colors: ['Kem Ánh Vàng', 'Đỏ Đất & Kem'],
    sizes: ['S', 'M', 'L', 'XL', 'May đo'],
    material: 'Vải dệt thủ công tự nhiên, viền chỉ vàng ánh kim',
    craftsmanship: 'Thiết kế riêng theo cặp đôi hoặc biểu diễn nghệ thuật',
    description:
      'Bộ trang phục thổ cẩm thiết kế hiện đại, thoáng nhẹ, cực kỳ nổi bật trong các bộ ảnh cưới ngoại cảnh cao nguyên và lễ hội văn hóa.',
    supportsTailoring: true,
  },
]

export const STUDIO_SERVICES: StudioService[] = [
  {
    id: 'makeup',
    name: 'Makeup Nghệ Thuật',
    tag: 'Cô dâu • Dự tiệc • Concept',
    priceFrom: 'Từ 1.200.000đ',
    duration: '90 – 150 phút',
    summary:
      'Phong cách trang điểm trong trẻo, căng bóng tự nhiên hoặc sang trọng quý phái, sử dụng mỹ phẩm high-end bền màu suốt ngày dài.',
    highlights: [
      'Makeup & làm tóc cô dâu ngày cưới / ăn hỏi',
      'Makeup dự tiệc, kỷ yếu, chụp ảnh chân dung',
      'Thử layout trước ngày trọng đại cùng chuyên gia',
    ],
    image: '/images/ao-cuoi.jpg',
  },
  {
    id: 'concept',
    name: 'Chụp Ảnh Concept Studio',
    tag: 'Editorial • Lookbook • Cưới',
    priceFrom: 'Từ 2.800.000đ',
    duration: '3 – 4 giờ',
    summary:
      'Bối cảnh studio ánh sáng tự nhiên và kiến trúc châu Âu tinh tế, thiết kế concept riêng cho từng cặp đôi, cá nhân và bộ ảnh thổ cẩm.',
    highlights: [
      'Đạo diễn ánh sáng & tạo dáng chuyên nghiệp',
      'Trọn gói trang phục NOVERA + Makeup + Phụ kiện',
      'Chỉnh màu phong cách tạp chí cao cấp, bàn giao nhanh',
    ],
    image: '/images/do-thiet-ke.jpg',
  },
  {
    id: 'ngoai-canh',
    name: 'Chụp Ảnh Ngoại Cảnh',
    tag: 'Lâm Đồng • Đà Lạt • Tây Nguyên',
    priceFrom: 'Từ 5.500.000đ',
    duration: '1 ngày trọn gói',
    summary:
      'Lưu giữ khoảnh khắc giữa thiên nhiên cao nguyên Lâm Đồng, rừng thông, hồ nước và hoàng hôn thơ mộng cùng ekip tận tâm.',
    highlights: [
      'Lên lịch trình địa điểm đẹp nhất theo mùa',
      'Hỗ trợ 2–3 bộ trang phục (Áo cưới, Vest, Thổ cẩm)',
      'Tặng album photobook cao cấp & ảnh cổng ép gỗ',
    ],
    image: '/images/do-tho-cam.jpg',
  },
]

export const TESTIMONIALS = [
  {
    name: 'Minh Thư & Hoàng Nam',
    role: 'Combo Áo Cưới + Vest + Ngoại Cảnh',
    quote:
      'Không gian showroom NOVERA rất sáng và sang. Váy cưới phom cực chuẩn, mặc cả ngày vẫn nhẹ nhàng. Ekip makeup và chụp ngoại cảnh ở Gia Nghĩa – Lâm Đồng quá tận tâm!',
  },
  {
    name: 'Chị Ngọc Hân',
    role: 'May đo Áo Dài & Đầm Dạ Hội',
    quote:
      'Mình đặt may áo dài cưới và đầm dự tiệc cho mẹ. Đường kim mũi chỉ tinh xảo, chất lụa mát và tôn dáng che khuyết điểm rất khéo. Nhận thêm mã giảm 20% khi đặt sớm nên quá ưng.',
  },
  {
    name: 'H’Yến Nhi',
    role: 'Thuê Đồ Thổ Cẩm Thiết Kế & Concept',
    quote:
      'Lần đầu thấy trang phục thổ cẩm được thiết kế hiện đại và lộng lẫy như vậy. Lên hình concept sáng bừng cả khung ảnh, bạn bè ai cũng hỏi địa chỉ NOVERA.',
  },
]

export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount)
}
