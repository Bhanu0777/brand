import Link from 'next/link'
import { Mail, Phone, MapPin, Instagram, Facebook } from 'lucide-react'

const shopLinks = [
  { href: '/shop', label: 'All Products' },
  { href: '/shop?category=home-living', label: 'Home & Living' },
  { href: '/shop?category=kitchen', label: 'Kitchen' },
  { href: '/shop?category=decor', label: 'Decor' },
  { href: '/shop?category=gifts', label: 'Gifts' },
]

const helpLinks = [
  { href: '/orders', label: 'Track Order' },
  { href: '/account/profile', label: 'My Account' },
  { href: '/faq', label: 'FAQ' },
  { href: '/returns', label: 'Returns & Refunds' },
  { href: '/shipping', label: 'Shipping Info' },
]

export function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 mt-auto">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div>
              <span className="text-xl font-bold text-white tracking-tight">
                Homemade<span className="text-amber-400">Goods</span>
              </span>
              <p className="mt-2 text-sm text-stone-400 leading-relaxed">
                Carefully crafted homemade products made with love. Every item tells a story of skill, care, and tradition.
              </p>
            </div>
            <div className="flex gap-3">
              <a
                href="#"
                aria-label="Instagram"
                className="p-2 rounded-lg bg-stone-800 hover:bg-stone-700 transition-colors"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="#"
                aria-label="Facebook"
                className="p-2 rounded-lg bg-stone-800 hover:bg-stone-700 transition-colors"
              >
                <Facebook className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Shop</h3>
            <ul className="space-y-2">
              {shopLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-stone-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Help</h3>
            <ul className="space-y-2">
              {helpLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-stone-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Contact</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm text-stone-400">
                <Mail className="h-4 w-4 mt-0.5 shrink-0" />
                <span>hello@homemadegoods.in</span>
              </li>
              <li className="flex items-start gap-2 text-sm text-stone-400">
                <Phone className="h-4 w-4 mt-0.5 shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-start gap-2 text-sm text-stone-400">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                <span>Bangalore, Karnataka, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} HomemadeGoods. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
