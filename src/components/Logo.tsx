export function Logo({ size = 44, tone = 'auto' }: { size?: number; tone?: 'auto' }) {
  void tone
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden>
      <rect width="96" height="96" rx="26" className="fill-brand dark:fill-accent" />
      <circle cx="48" cy="36" r="13" className="fill-accent dark:fill-[#F6EFE3]" />
      <path d="M16 76C27 67 40 67 48 73C56 67 69 67 80 76V58C69 49 56 49 48 55C40 49 27 49 16 58Z" fill="#F6EFE3" className="dark:fill-[#121A2B]" />
      <path d="M48 55V73" strokeWidth="2.5" className="stroke-brand dark:stroke-accent" />
    </svg>
  )
}
