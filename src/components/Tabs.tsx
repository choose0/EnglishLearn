const TABS = [['home', '홈'], ['words', '단어장'], ['settings', '설정']] as const
export type Tab = (typeof TABS)[number][0]

export default function Tabs({ active, onGo }: { active: Tab; onGo: (t: Tab) => void }) {
  return (
    <nav className="tabs">
      {TABS.map(([k, label]) => (
        <button key={k} className={k === active ? 'on' : ''} onClick={() => onGo(k)} aria-current={k === active ? 'page' : undefined}>
          <i className={`ic ic-${k}`} />{label}
        </button>
      ))}
    </nav>
  )
}
