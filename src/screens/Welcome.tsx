import Logo from '../components/Logo'
import { allWords } from '../data/words'

export default function Welcome({ onStart, onSkip }: { onStart: () => void; onSkip: () => void }) {
  return (
    <main className="welcome">
      <Logo size={72} />
      <h1>영어 단어,<br />잊을 때쯤 다시 만나요</h1>
      <ul>
        <li><b>4단계 · {allWords.length}개</b><span>중학 기초부터 원서까지</span></li>
        <li><b>자동 복습</b><span>1 · 3 · 7 · 14 · 30일 간격으로 다시 나와요</span></li>
        <li><b>오프라인 OK</b><span>비행기 안에서도 학습할 수 있어요</span></li>
      </ul>
      <div className="foot">
        <button className="primary" onClick={onStart}>레벨 테스트로 시작</button>
        <button className="ghost" onClick={onSkip}>건너뛰기</button>
      </div>
    </main>
  )
}
