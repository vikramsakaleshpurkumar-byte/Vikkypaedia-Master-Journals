export function Logo({ size = 36, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#13294B" />
      <rect x="2" y="2" width="60" height="60" rx="14" stroke="#5FA8A0" strokeOpacity="0.35" strokeWidth="1.5" />
      {/* Open journal pages */}
      <path
        d="M14 21C14 19.3431 15.3431 18 17 18H27C29.7614 18 32 20.2386 32 23V46C32 44.3431 30.6569 43 29 43H17C15.3431 43 14 41.6569 14 40V21Z"
        fill="#FFFFFF"
      />
      <path
        d="M50 21C50 19.3431 48.6569 18 47 18H37C34.2386 18 32 20.2386 32 23V46C32 44.3431 33.3431 43 35 43H47C48.6569 43 50 41.6569 50 40V21Z"
        fill="#D5ECEA"
      />
      {/* Subtle text lines */}
      <rect x="18" y="24" width="9" height="2.2" rx="1.1" fill="#13294B" fillOpacity="0.65" />
      <rect x="18" y="29" width="10" height="2.2" rx="1.1" fill="#13294B" fillOpacity="0.35" />
      <rect x="18" y="34" width="7.5" height="2.2" rx="1.1" fill="#13294B" fillOpacity="0.35" />
      {/* Bookmark ribbon in muted teal */}
      <path d="M40 18H46V33L43 30.2L40 33V18Z" fill="#3A7A73" />
      {/* Subtle scientific node accent */}
      <circle cx="43" cy="38" r="2.2" fill="#13294B" fillOpacity="0.45" />
    </svg>
  )
}
