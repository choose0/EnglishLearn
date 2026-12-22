export default function Logo({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#1b2559" />
      <rect x="13" y="15" width="38" height="34" rx="7" fill="#fff" />
      <rect x="19" y="25" width="26" height="9" rx="2" fill="#ffd23f" />
      <rect x="19" y="39" width="15" height="3.5" rx="1.75" fill="#1b2559" />
    </svg>
  )
}
