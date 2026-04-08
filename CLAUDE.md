# CLAUDE.md

## Project Overview

여러 SaaS 서비스의 기반이 되는 코어 시스템. 관리자 관리, 메뉴 관리, 인증, 시스템 설정 등 공통 기능을 제공한다.

## Tech Stack

- **Frontend:** TypeScript + React + Next.js 15 (App Router)
- **Backend:** Python + FastAPI + SQLAlchemy
- **Database:** PostgreSQL
- **인증:** JWT (Access Token + Refresh Token)

## Directory Structure

```
core-project/
├── frontend/             # Next.js 앱
│   └── src/
│       ├── app/          # App Router 페이지
│       ├── components/   # UI 컴포넌트
│       ├── hooks/        # 커스텀 훅
│       ├── lib/          # API 클라이언트, 유틸
│       └── types/        # TypeScript 타입 정의
├── backend/              # FastAPI 앱
│   └── app/
│       ├── api/          # 라우터 (v1/)
│       ├── core/         # 설정, 보안, DB
│       ├── models/       # SQLAlchemy 모델
│       ├── schemas/      # Pydantic 스키마
│       └── services/     # 비즈니스 로직
└── docs/
    └── specs/
        ├── active/       # 진행 중인 슬라이스 스펙
        └── archive/      # 완료된 슬라이스 스펙
```

---

## Development Commands

- lint: `cd frontend && npm run lint && cd ../backend && ruff check .`
- typecheck: `cd frontend && npm run type-check && cd ../backend && mypy app`
- test: `cd frontend && npm test && cd ../backend && pytest`
- test:e2e: `cd frontend && npx playwright test`
- coverage-threshold: `80`
- audit: `cd frontend && npm audit && cd ../backend && pip-audit`
- build: `cd frontend && npm run build`
- dev: `cd frontend && npm run dev` / `cd backend && uvicorn app.main:app --reload`

---

## Code Conventions

### 공통
- 함수는 20줄 이내
- 디버그 로그 코드에 남기지 말 것

### Frontend (TypeScript / Next.js)
- `any` 타입 사용 금지
- 컴포넌트 파일명: PascalCase (`UserTable.tsx`)
- 훅 파일명: camelCase (`useAdminList.ts`)
- 유틸 파일명: camelCase (`formatDate.ts`)
- CSS: Tailwind CSS 사용, 하드코딩 스타일 금지

### Backend (Python / FastAPI)
- 파일/모듈명: snake_case
- 클래스명: PascalCase
- 함수명: snake_case
- Pydantic v2 사용
- 타입 힌트 필수

## Commit Message Style

Conventional Commits 사용:

```
feat: 새로운 기능 추가
fix: 버그 수정
refactor: 코드 리팩토링
test: 테스트 추가/수정
chore: 빌드, 설정 변경
docs: 문서 수정
```

예시: `feat: 관리자 목록 조회 API 추가`

---

## Behavior Rules

아래 규칙은 모든 프로젝트에 공통 적용됩니다.

- 스펙 없이 구현 금지 — Minor/Major 변경은 반드시 `docs/specs/active/` 스펙 먼저
- 레이어 순서 준수 — tasks.md에 정의된 순서 기준 (planner가 도메인에 맞게 결정)
- 생성과 평가 분리 — generator는 코드 생성만, evaluator는 검증만
- 스펙에 없는 기능 추가 금지
- 함수는 20줄 이내
- 디버그 로그 코드에 남기지 말 것
- `any` 타입 사용 금지 (TypeScript)
- DB 마이그레이션 없이 스키마 변경 금지 (Alembic 사용)

## Design Assets

외부 디자인 도구(Figma, Stitch 등) 산출물은 아래 구조로 저장하세요.
planner가 `/spec` 실행 시 자동으로 읽어 design.md에 반영합니다.

```
docs/
└── design/
    ├── shared/           ← 전체 공용 (디자인 토큰, 공통 컴포넌트 명세)
    └── {슬라이스명}/     ← 슬라이스별 화면 디자인
        ├── *.png / *.jpg
        ├── *.json / *.css
        └── *.md
```

- 파일 형식 무관 (PNG, JSON, CSS, 마크다운 등)
- 가져오는 방법 무관 (직접 복붙, MCP, 프롬프트 작성 등)
- 파일이 없으면 planner가 기획 기반으로 직접 추론

## Out of Scope

- `dist/`, `.next/`, `__pycache__/`, `*.pyc`
- `node_modules/`
- `*.lock` (package-lock.json, uv.lock 등)
- `alembic/versions/` (마이그레이션 파일은 직접 수정 금지)

---

## Test Strategy

### Unit Test
- 대상: 순수 함수, 유틸, 훅, 서비스 레이어
- 도구: Frontend — Vitest / Backend — pytest
- 커버리지 기준: `Development Commands`의 `coverage-threshold` 참조

### Integration Test
- 대상: API 엔드포인트, DB 연동, 모듈 간 상호작용
- 도구: Frontend — Vitest + MSW / Backend — pytest + httpx + testcontainers

### E2E Test
- 대상: 주요 사용자 시나리오 (로그인, 관리자 CRUD, 메뉴 관리)
- 도구: Playwright
- 실행 명령어: `Development Commands`의 `test:e2e` 참조

### 테스트 작성 규칙
- Layer 5(Test)는 건너뛸 수 없음 — evaluator가 반드시 검증
- E2E는 슬라이스 완료 후 핵심 플로우 최소 1개 이상 작성
- 테스트 없는 코드는 검증 실패 처리
