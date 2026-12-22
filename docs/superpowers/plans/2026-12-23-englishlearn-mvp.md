# EnglishLearn MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 폰(Android)에 설치해 오프라인으로 쓰는 프리셋 영어 단어 복습 PWA를 만든다.

**Architecture:** 서버 없는 정적 SPA. 단어는 정적 JSON, 학습 기록은 IndexedDB. 로직(간격 반복, 일일 큐, 퀴즈 생성, 스트릭)은 UI와 분리된 순수 함수로 두고 vitest로 검증한다.

**Tech Stack:** Vite, React, TypeScript, vite-plugin-pwa, vitest, idb-keyval (구현 시 각 라이브러리 최신 API는 Context7로 확인), Vercel 정적 배포.

**Spec:** `PRD.md`

## Global Constraints

- 난이도 4단계: ① 중학 기초 ② 고교 ③ 토익 ④ 교양·원서 (`Level = 1|2|3|4`)
- 복습 간격(일): 1 → 3 → 7 → 14 → 30, 오답 시 처음(내일)으로
- 기본 목표: 새 단어 10, 복습 상한 50 (설정에서 변경 가능)
- 카드 유형 3가지: 뜻 고르기(4지선다), 철자 입력, 예문 빈칸
- 발음은 브라우저 TTS(`speechSynthesis`) 사용, 외부 API·런타임 AI·서버·회원가입 없음
- 단어 항목: `{ id, word, pos, meaning, example, exampleKo, level }`
- 날짜 기준은 기기 로컬 날짜 문자열 `YYYY-MM-DD`
- UI 텍스트는 한국어, 모바일 세로 화면 우선

## Review Focus

- 복습 대상이 상한을 넘으면 기한이 가장 오래 지난 카드부터 상한만큼만 나온다.
- 자정을 넘기거나 하루를 건너뛰면 스트릭이 올바르게 이어지거나 0으로 리셋된다.
- 해당 단계 단어가 4개 미만이어도 4지선다가 깨지지 않고, 오답 보기에 정답과 같은 뜻이 들어가지 않는다.
- 철자 입력은 대소문자와 앞뒤 공백을 무시하고 채점한다.
- 잘못된 JSON을 가져와도 기존 학습 기록이 지워지지 않는다.

---

### Task 1: 프로젝트 골격 + PWA 설정

**Files:**
- Create: Vite React-TS 프로젝트 (현재 폴더 `EnglishLearn`), `vite.config.ts`(PWA 플러그인), `src/main.tsx`, `src/App.tsx`
- Test: `src/smoke.test.ts`

**Interfaces:**
- Produces: `npm run dev|build|test` 동작, 설치 가능한 매니페스트(이름 "EnglishLearn", standalone, 아이콘 192/512), 서비스워커가 정적 자원 프리캐시

- [ ] **Step 1:** `git init`, Vite react-ts 템플릿으로 현재 폴더에 스캐폴딩, `vite-plugin-pwa`·`vitest`·`idb-keyval` 설치
- [ ] **Step 2:** `src/smoke.test.ts`에 `expect(1+1).toBe(2)` 작성 후 `npm test` 실행 → PASS
- [ ] **Step 3:** `vite.config.ts`에 PWA 설정(manifest, `registerType: 'autoUpdate'`, 아이콘) 추가
- [ ] **Step 4:** `npm run build` 성공 및 `dist`에 `manifest.webmanifest`와 서비스워커 생성 확인
- [ ] **Step 5:** `.gitignore` 확인 후 커밋 `chore: scaffold pwa project`

### Task 2: 간격 반복 로직

**Files:**
- Create: `src/lib/srs.ts`
- Test: `src/lib/srs.test.ts`

**Interfaces:**
- Produces:
  - `type Card = { id: string; stage: number; due: string }` (`stage` 0~4 = 간격 1,3,7,14,30일 인덱스, `due`는 `YYYY-MM-DD`)
  - `answer(card: Card, correct: boolean, today: string): Card`
  - `addDays(date: string, n: number): string`

- [ ] **Step 1:** 테스트 작성: 정답이면 stage+1 및 `due = today + INTERVALS[stage]`; 마지막 단계(4)에서 정답이면 stage 유지, 30일 후; 오답이면 stage 0, due는 내일; `addDays('2026-12-31', 1) === '2027-01-01'`
- [ ] **Step 2:** `npx vitest run src/lib/srs.test.ts` → FAIL 확인
- [ ] **Step 3:** `srs.ts` 구현. `INTERVALS = [1,3,7,14,30]`. 날짜 계산은 `Date` 로컬 기준 문자열 변환
- [ ] **Step 4:** 테스트 → PASS
- [ ] **Step 5:** 커밋 `feat: spaced repetition logic`

### Task 3: 단어 데이터 타입 + 시드 + 로더

**Files:**
- Create: `src/data/types.ts`, `src/data/words/level1.json` ~ `level4.json`(각 시드 15개), `src/data/words.ts`
- Test: `src/data/words.test.ts`

**Interfaces:**
- Produces:
  - `type Word = { id: string; word: string; pos: string; meaning: string; example: string; exampleKo: string; level: 1|2|3|4 }`
  - `allWords: Word[]`, `wordsByLevel(level): Word[]`, `wordById(id): Word | undefined`

- [ ] **Step 1:** 테스트: 모든 단어에 필수 필드 존재, `id` 중복 없음, 예문이 해당 `word`를 (대소문자 무시) 포함, 각 level에 1개 이상
- [ ] **Step 2:** 시드 JSON 작성(레벨당 15개, 나머지는 Task 10에서 확장), `words.ts`에서 정적 import
- [ ] **Step 3:** 테스트 → PASS, 커밋 `feat: word data schema and seed`

### Task 4: 저장소 (기록·설정·스트릭·백업)

**Files:**
- Create: `src/lib/store.ts`, `src/lib/streak.ts`
- Test: `src/lib/streak.test.ts`, `src/lib/backup.test.ts`

**Interfaces:**
- Consumes: `Card` (Task 2)
- Produces:
  - `type Settings = { level: 1|2|3|4; newPerDay: number; reviewCap: number; reminderTime: string }` (기본 `{1,10,50,'20:00'}`)
  - `type AppState = { cards: Record<string, Card>; settings: Settings; streak: { count: number; last: string }; doneToday: { date: string; newCount: number; reviewCount: number } }`
  - `loadState(): Promise<AppState>`, `saveState(s: AppState): Promise<void>` (idb-keyval)
  - `bumpStreak(streak, today): {count; last}` (어제까지 이어졌으면 +1, 오늘 이미 갱신이면 유지, 하루 이상 건너뛰었으면 1로 리셋)
  - `exportBackup(s: AppState): string`, `parseBackup(json: string): AppState` (형식 오류 시 throw)

- [ ] **Step 1:** 테스트: 스트릭 연속·동일일·건너뜀 3경우; `parseBackup(exportBackup(s))`가 원본과 동일; 잘못된 JSON·필드 누락 시 throw
- [ ] **Step 2:** 테스트 FAIL 확인 후 `streak.ts`, `store.ts` 구현. 가져오기 UI는 `parseBackup` 성공 후에만 `saveState` 호출하도록 설계
- [ ] **Step 3:** 테스트 PASS, 커밋 `feat: storage, streak, backup`

### Task 5: 오늘의 큐 생성

**Files:**
- Create: `src/lib/queue.ts`
- Test: `src/lib/queue.test.ts`

**Interfaces:**
- Consumes: `AppState`, `Word`, `wordsByLevel`
- Produces: `buildQueue(state: AppState, words: Word[], today: string): { review: string[]; fresh: string[] }` (단어 id 목록)

- [ ] **Step 1:** 테스트: 복습은 `due <= today`인 카드, 오래된 `due`부터 정렬 후 `reviewCap - doneToday.reviewCount`개만; 새 단어는 현재 level 중 `cards`에 없는 단어를 `newPerDay - doneToday.newCount`개; 남은 한도 0이면 빈 배열; 해당 level 새 단어 소진 시 있는 만큼만
- [ ] **Step 2:** FAIL 확인 → 구현 → PASS
- [ ] **Step 3:** 커밋 `feat: daily queue builder`

### Task 6: 퀴즈 카드 생성·채점

**Files:**
- Create: `src/lib/quiz.ts`
- Test: `src/lib/quiz.test.ts`

**Interfaces:**
- Consumes: `Word`
- Produces:
  - `type Quiz = { kind: 'choice'; prompt: string; options: string[]; answer: string } | { kind: 'spell'; prompt: string; answer: string } | { kind: 'cloze'; prompt: string; answer: string }`
  - `makeQuiz(word: Word, kind: Quiz['kind'], pool: Word[], rand?: () => number): Quiz`
  - `isCorrect(quiz: Quiz, input: string): boolean`

- [ ] **Step 1:** 테스트: choice는 보기 4개(풀이 부족하면 가능한 만큼), 정답 포함, 중복·정답과 같은 뜻 없음; spell 채점은 `" Apple "`과 `apple` 일치; cloze는 예문에서 단어가 `____`로 치환(대소문자·활용형 첫 일치 처리)되고 정답은 원형 단어
- [ ] **Step 2:** FAIL → 구현 → PASS
- [ ] **Step 3:** 커밋 `feat: quiz generation and grading`

### Task 7: 홈·학습 세션 UI

**Files:**
- Create: `src/screens/Home.tsx`, `src/screens/Session.tsx`, `src/lib/useAppState.ts`, `src/lib/tts.ts`
- Modify: `src/App.tsx`
- Test: `src/screens/Session.test.tsx`

**Interfaces:**
- Consumes: Task 2~6 전체
- Produces: `useAppState(): { state: AppState; update(fn): void }`, `speak(text: string): void` (`speechSynthesis`, 영어 음성)

- [ ] **Step 1:** 테스트(React Testing Library): 새 단어 카드가 먼저 단어·뜻·예문을 보여준 뒤 퀴즈로 넘어간다; 정답 클릭 시 `answer()`가 적용되어 상태의 `cards`가 갱신되고 `doneToday`가 증가한다
- [ ] **Step 2:** FAIL 확인 후 구현. 홈은 스트릭·오늘 할 것(복습 N + 새 M)·단계·진행바·[시작하기]. 세션은 카드 하나씩, 새 단어는 소개 → 퀴즈 3종 중 임의 선택, 완료 시 `bumpStreak`
- [ ] **Step 3:** PASS, 오프라인 데이터 보존 확인을 위해 `npm run dev`로 수동 1회 학습, 커밋 `feat: home and study session`

### Task 8: 설정 + 레벨 테스트

**Files:**
- Create: `src/screens/Settings.tsx`, `src/screens/LevelTest.tsx`, `src/lib/levelTest.ts`
- Test: `src/lib/levelTest.test.ts`

**Interfaces:**
- Produces: `recommendLevel(results: { level: 1|2|3|4; correct: boolean }[]): 1|2|3|4` (1단계부터 차례로 정답률 ≥ 0.7인 동안 올라가다 처음 미달한 단계 직전의 단계를 반환; 1단계도 미달이면 1)

- [ ] **Step 1:** 테스트: 레벨별 5문항 결과에서 정답률 ≥ 0.7인 연속 최고 단계를 반환, 1단계도 미달이면 1
- [ ] **Step 2:** FAIL → 구현 → PASS
- [ ] **Step 3:** 설정 화면: 단계 변경, 새 단어 수·복습 상한(1~200 숫자 검증), 알림 시간, 백업 내보내기(파일 다운로드)·가져오기(`parseBackup` 실패 시 오류 메시지 표시, 기존 데이터 유지). 첫 실행 시 레벨 테스트로 이동
- [ ] **Step 4:** 목표 변경이 홈의 "오늘 할 것"에 즉시 반영되는지 수동 확인, 커밋 `feat: settings, level test, backup ui`

### Task 9: 복습 알림 (best effort)

**Files:**
- Create: `src/lib/notify.ts`
- Modify: `vite.config.ts`(커스텀 서비스워커로 전환 필요 시 `injectManifest`), `src/screens/Settings.tsx`

**Interfaces:**
- Produces: `enableReminder(time: string): Promise<'granted'|'denied'|'unsupported'>`

- [ ] **Step 1:** 서버가 없어 정식 Web Push는 불가. Android 설치형 PWA의 Periodic Background Sync로 하루 1회 오늘 복습 수가 있으면 로컬 알림을 띄운다. Context7로 현재 API 확인 후 구현
- [ ] **Step 2:** 실제 폰에 설치해 알림 도착 여부 수동 확인. 불안정하면 결과를 사용자에게 보고하고 대안(앱 열 때 안내 배너 / 외부 푸시 서비스) 결정
- [ ] **Step 3:** 커밋 `feat: best-effort daily reminder`

### Task 10: 콘텐츠 확장 (MVP ~1,200개)

**Files:**
- Modify: `src/data/words/level1.json` ~ `level4.json` (단계당 약 300개)
- Test: `src/data/words.test.ts` (Task 3 테스트 재사용)

- [ ] **Step 1:** 단계별 공개 빈도·레벨 기준을 참고해 단어 선정, 뜻·예문·예문 번역 작성. 한 번에 단계당 100개씩 추가 후 데이터 테스트 실행
- [ ] **Step 2:** 중복 단어·id 충돌·예문에 단어 미포함 케이스를 테스트가 잡는지 확인, 커밋 `content: expand word lists`

### Task 11: 배포 + 폰 설치 검증

- [ ] **Step 1:** Vercel 정적 배포(`vercel deploy`는 사용자 승인 후), HTTPS URL 확인
- [ ] **Step 2:** Android Chrome에서 "홈 화면에 추가" → 비행기 모드에서 세션 1회 완료, 앱 재실행 후 기록 유지, 백업 내보내기·가져오기 왕복 확인
- [ ] **Step 3:** 결과 기록, 남은 이슈는 PRD §8로 이동

---

## 자체 점검 결과
- PRD §4.1~4.7, §5, §7 모두 Task 2~10에 대응. §7 성공 기준은 Task 11에서 검증.
- 타입(`Card`, `Word`, `AppState`, `Settings`) 이름은 전 Task에서 동일.
- 알림은 PRD의 "푸시"가 서버 없이는 보장되지 않아 Task 9를 best effort로 낮춤.
