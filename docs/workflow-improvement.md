# 워크플로우 개선 리포트

> 작성일: 2026-04-07  
> 근거: Core System 개발 세션 (auth / admin-management / menu-management / system-settings)

---

## 배경

`/spec → /build → /verify` 순서를 밟았음에도 수동 수정 요청이 반복됐다.  
원인을 에이전트/스킬 레이어별로 분석한다.

---

## 문제 1 — 스펙을 슬라이스별로 하나씩 만들고 바로 개발했다

### 현재 흐름 (문제)

```
/spec → /build → /verify → /archive   ← 슬라이스 1개 완료
/spec → /build → /verify → /archive   ← 슬라이스 2개 완료
...
```

슬라이스를 순서대로 하나씩 스펙 작성 → 개발 → 검증하는 방식.

### 실제 발생한 문제

- 슬라이스 2(admin-management)를 개발하다가 슬라이스 1(auth)에서 만든 `AuditLog.metadata` 컬럼이 SQLAlchemy 예약어임을 발견 → 이미 완료된 슬라이스 수정 필요
- `admin_audit_logs`와 `audit_logs` 두 테이블이 별도 슬라이스에서 각각 설계됨 → 연동 누락, 시스템 감사로그 페이지에 데이터 없음
- Alembic revision 체인이 슬라이스마다 독립적으로 생성됨 → `0002` 중복 3개 발생, 수동 정렬 필요
- 프론트엔드 상태관리 패턴이 슬라이스마다 달라짐 → 나중에 전체 교체 필요

### 올바른 흐름 (개선)

```
/spec (슬라이스 전체)
  → 모든 슬라이스 스펙 완성
  → 슬라이스 간 의존성 / 공유 테이블 / 공통 패턴 확정
  → 개발 순서 확정

/build (슬라이스 1)
/verify (슬라이스 1)
/archive (슬라이스 1)

/build (슬라이스 2)
...
```

**스펙은 전체를 먼저 다 만든 뒤 개발을 시작해야 한다.**  
슬라이스 간 공유되는 테이블, 타입, 패턴을 미리 합의해야 개발 중 역행이 없다.

---

## 문제 2 — `planner` 에이전트 스펙 누락

| 빠진 항목 | 발생한 문제 |
|-----------|-------------|
| 기술 스택 미명시 (axios / react-query / zustand) | generator가 `fetch + useState`로 생성 → 완료 후 전체 교체 |
| 인증 흐름 세부사항 없음 | Keycloak Public/Confidential 구분, `client_secret` 포함 여부 미결정 → 런타임 오류 |
| Next.js Route Handler 제약 미기재 | callback을 `page.tsx`로 생성 → 쿠키 설정 불가, 수동 변환 |
| FK 관계 및 삭제 정책 미정의 | `admin_audit_logs.target_admin_id` FK → 삭제 시 위반, SET NULL 처리 누락 |
| 크로스 슬라이스 공유 테이블 미협의 | `admin_audit_logs`와 `audit_logs` 분리 설계 → 감사로그 통합 누락 |

### 개선: specs.md 템플릿에 추가할 섹션

```markdown
## 기술 스택 결정
- API 호출: {axios | fetch}
- 서버 상태: {react-query | swr | 없음}
- 클라이언트 상태: {zustand | context | 없음}
- 인증 흐름 상세: {client_id, client_type, cookie 전략}

## DB 제약 및 관계
- FK 목록 및 삭제 정책 (CASCADE / SET NULL / RESTRICT)
- 크로스 슬라이스 데이터 공유 전략 (공유 테이블, 이벤트, 없음)
```

### 개선: planner 에이전트 인터뷰 항목 추가

현재 인터뷰 항목 5개에 아래 2개 추가:

6. **공통 패턴 확정** — "프론트엔드 상태관리 스택을 확정해 주세요. (HTTP 클라이언트 / 서버 상태 / 클라이언트 상태)"
7. **크로스 슬라이스 공유** — "여러 슬라이스에서 공유하는 테이블이나 타입이 있나요? 있으면 지금 결정하세요."

---

## 문제 3 — `generator` 에이전트 생성 불완전

| 빠진 항목 | 발생한 문제 |
|-----------|-------------|
| Alembic chain 검증 없이 생성 | `revision = "0002"` 중복 3개 → 수동 정렬 |
| 기존 파일 확인 없이 덮어씀 | 이전 슬라이스 파일과 충돌 |
| Python 버전 확인 없음 | 3.9 venv에서 `str \| None` 문법 생성 → 실행 불가 |
| Next.js 제약 미반영 | `page.tsx`에 쿠키 설정 코드 생성 → 동작 안 함 |
| 백엔드 직접 호출 코드 생성 | `API_BASE = "http://localhost:8000"` 하드코딩 → 프록시 패턴 위반 |
| mutation 후 리패치 없음 | `useState` 기반 수동 fetch만 생성, invalidation 없음 |

### 개선: generator 에이전트 추가 규칙

```
### 생성 전 검증
- Alembic 파일 생성 전: versions/ 폴더의 최신 revision 확인 후 chain 연결
- Python 파일 생성 전: pyproject.toml 또는 .python-version 확인
- 기존 파일 존재 시: 반드시 Read 후 병합, 덮어쓰기 금지

### 프레임워크 제약 (Next.js)
- 쿠키 설정은 Route Handler(route.ts)에서만 가능, page.tsx 금지
- 백엔드 직접 호출 금지, /app/api/ Route Handler 경유 필수
- 환경변수 하드코딩 금지, process.env.* 사용

### 상태관리 패턴 (CLAUDE.md에 react-query 명시 시)
- 데이터 조회: useQuery
- 데이터 변경: useMutation + onSuccess에서 invalidateQueries
- 전역 클라이언트 상태: zustand store
```

---

## 문제 4 — `evaluator` 에이전트 검증 범위 부족

| 빠진 항목 | 발생한 문제 |
|-----------|-------------|
| E2E를 "명령어 없으면 스킵" 처리 | generator가 E2E 파일 미생성해도 통과 → E2E 없는 채로 archive |
| 검증 실패 시 generator 피드백 없음 | 사용자가 직접 수정 요청해야 함 → 반복 대화 |
| 컴포넌트 테스트 wrapper 검증 없음 | QueryClientProvider 누락 → 테스트 실패를 generator 피드백 없이 통과 |
| 크로스 슬라이스 회귀 검증 없음 | 신규 슬라이스 개발 후 이전 슬라이스 테스트 실패 여부 미확인 |
| 런타임 동작 검증 없음 | 쿠키 오류, asyncpg loop 오류 등 런타임에서만 발견 |

### 개선: evaluator 에이전트 추가 규칙

```
### E2E 테스트 (CLAUDE.md에 test:e2e 있으면 필수)
- E2E 파일이 없으면 "실패" 처리, 스킵 불가
- 검증 실패 보고에 "E2E 파일 생성 필요" 명시

### 피드백 루프
- 검증 실패 시 generator 에이전트에 수정 요청 자동 전달
- 수정 → 재검증 최대 2회 자동 반복, 그래도 실패 시 사용자 보고

### 크로스 슬라이스 회귀 검증
- 전체 테스트 실행 (현재 슬라이스만 아니라 pytest / npm test 전체)
- 이전 슬라이스 테스트가 신규로 인해 실패하면 반드시 보고

### 런타임 스모크 테스트
- 백엔드: uvicorn 기동 후 주요 엔드포인트 curl 확인
- 프론트엔드: next build 성공 여부 확인

### 테스트 환경 검증
- react-query 사용 시: 컴포넌트 테스트에 QueryClientProvider wrapper 존재 확인
- zustand 사용 시: 테스트 간 store 초기화 확인
- 백엔드: pytest-anyio scope=function, asyncpg 이벤트 루프 격리 확인
```

---

## 문제 5 — CLAUDE.md 템플릿에 스택 정보 없음

generator는 CLAUDE.md를 기준으로 생성한다.  
CLAUDE.md에 없는 스택은 generator가 알 수 없어 기본값(fetch/useState/Context)으로 생성한다.

### 개선: CLAUDE.md 템플릿 추가 섹션

```markdown
## Client Architecture

### HTTP 클라이언트
- axios 인스턴스 사용 (`src/lib/axios.ts`)
- withCredentials: true (쿠키 자동 전송)
- 401 인터셉터: /api/auth/refresh 호출 후 원래 요청 retry
- 백엔드 직접 호출 금지, 반드시 Next.js Route Handler(/app/api/) 경유

### 서버 상태 관리
- @tanstack/react-query 사용
- 데이터 조회: useQuery
- 데이터 변경: useMutation + onSuccess에서 invalidateQueries
- QueryClientProvider는 app/layout.tsx에서 전체 감싸기

### 클라이언트 상태 관리
- zustand 사용
- 인증 상태(user, status)는 auth-store.ts에서 관리

## 테스트 환경 설정

### Frontend 테스트
- 모든 컴포넌트 테스트: QueryClientProvider wrapper 필수
- zustand store: 테스트 전 초기화 필수
- MSW로 API 모킹

### Backend 테스트
- pytest-anyio scope: function (이벤트 루프 격리)
- asyncpg: 테스트별 독립 연결 사용
```

---

## 개선 흐름 요약

```
[현재]
/spec (슬라이스 1개) → /build → /verify → /archive
/spec (슬라이스 2개) → /build → /verify → /archive
...문제 발생 시 이전 슬라이스 역행...

[개선]
/spec (전체 슬라이스 한번에)
  ↓ 슬라이스 간 공유 테이블/패턴/스택 전체 확정
  ↓ 개발 순서 확정

/build (슬라이스 1) → /verify (E2E 포함, 회귀 포함) → /archive
/build (슬라이스 2) → /verify → /archive
...한 방향으로만 진행...
```

---

## 수정 대상 파일 목록

| 파일 | 수정 내용 |
|------|-----------|
| `.claude/agents/planner.md` | specs.md 템플릿에 기술스택/FK/크로스슬라이스 섹션 추가, 인터뷰 항목 6·7번 추가 |
| `.claude/agents/generator.md` | Alembic chain 검증, Python 버전 확인, Next.js 제약, react-query 패턴 규칙 추가 |
| `.claude/agents/evaluator.md` | E2E 필수화, 피드백 루프 자동화, 회귀 검증, 런타임 스모크, Provider wrapper 검증 추가 |
| CLAUDE.md 템플릿 (하네스 공통) | Client Architecture 섹션, 테스트 환경 설정 섹션 추가 |
| `/spec` 스킬 | "스펙은 전체 슬라이스를 한번에 완성하고 개발 시작" 원칙 명시 |
