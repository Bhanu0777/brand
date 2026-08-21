export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F5EFE7] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <a href="/" className="inline-block">
            <span className="text-2xl font-bold text-stone-900">
              Homemade<span className="text-amber-700">Goods</span>
            </span>
          </a>
        </div>
        {children}
      </div>
    </div>
  )
}
