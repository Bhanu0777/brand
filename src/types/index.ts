export type UserRole = 'customer' | 'admin'

export type OrderStatus =
  | 'PENDING'
  | 'PAID'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED'

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'

export type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK'

// ---------- Database Row Types ----------

export interface Profile {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  role: UserRole
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  category_id: string | null
  name: string
  slug: string
  description: string | null
  price: number
  compare_price: number | null
  sku: string
  stock_quantity: number
  low_stock_threshold: number
  materials: string | null
  dimensions: string | null
  weight: string | null
  care_instructions: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  // Joined fields
  category?: Category
  images?: ProductImage[]
  average_rating?: number
  review_count?: number
}

export interface ProductImage {
  id: string
  product_id: string
  url: string
  alt_text: string | null
  sort_order: number
  created_at: string
}

export interface Address {
  id: string
  user_id: string
  full_name: string
  phone: string
  address_line1: string
  address_line2: string | null
  city: string
  state: string
  postal_code: string
  country: string
  is_default: boolean
  created_at: string
  updated_at: string
}

export interface Cart {
  id: string
  user_id: string
  created_at: string
  updated_at: string
  items?: CartItem[]
}

export interface CartItem {
  id: string
  cart_id: string
  product_id: string
  quantity: number
  created_at: string
  updated_at: string
  product?: Product
}

export interface Order {
  id: string
  user_id: string | null
  order_number: string
  subtotal: number
  shipping_amount: number
  tax_amount: number
  discount_amount: number
  total_amount: number
  currency: string
  status: OrderStatus
  payment_status: PaymentStatus
  shipping_address: ShippingAddressSnapshot
  notes: string | null
  created_at: string
  updated_at: string
  // Joined fields
  items?: OrderItem[]
  payment?: Payment
  profile?: Profile
}

export interface ShippingAddressSnapshot {
  full_name: string
  phone: string
  address_line1: string
  address_line2?: string | null
  city: string
  state: string
  postal_code: string
  country: string
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string | null
  product_name: string
  sku: string
  quantity: number
  unit_price: number
  total_price: number
  created_at: string
  product?: Product
}

export interface Payment {
  id: string
  order_id: string
  razorpay_order_id: string
  razorpay_payment_id: string | null
  razorpay_signature: string | null
  amount: number
  currency: string
  status: PaymentStatus
  created_at: string
  updated_at: string
}

export interface Review {
  id: string
  product_id: string
  user_id: string
  order_id: string
  rating: number
  title: string | null
  comment: string | null
  is_approved: boolean
  created_at: string
  profile?: Profile
}

// ---------- Cart (client-side guest) ----------

export interface GuestCartItem {
  product_id: string
  quantity: number
  product: Product
}

// ---------- Filter / Search types ----------

export interface ProductFilters {
  category?: string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  search?: string
  sort?: 'featured' | 'newest' | 'price_asc' | 'price_desc' | 'best_selling'
  page?: number
  limit?: number
}

// ---------- API Response types ----------

export interface ApiResponse<T> {
  data?: T
  error?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}
