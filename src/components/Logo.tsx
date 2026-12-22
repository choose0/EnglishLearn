export default function Logo({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#2a5bd7" />
      <path fill="#fff" d="M20 16h25v7H27v6h14v7H27v6h18v7H20z" />
    </svg>
  )
}
