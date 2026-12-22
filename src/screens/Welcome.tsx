import Logo from '../components/Logo'

export default function Welcome({ onStart, onSkip }: { onStart: () => void; onSkip: () => void }) {
  return (
    <main className="welcome">
      <Logo size={48} />
      <h1>단어 20개로<br />수준부터 확인할게요</h1>
      <p>맞힌 개수를 보고 시작 단계를 추천해 드려요. 설정에서 언제든 바꿀 수 있어요.</p>
      <div className="foot">
        <button className="primary" onClick={onStart}>시작하기</button>
        <button className="plain" onClick={onSkip}>건너뛰고 1단계부터</button>
      </div>
    </main>
  )
}
