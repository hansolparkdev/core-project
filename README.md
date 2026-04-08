# Core Project

여러 SaaS 서비스의 기반이 되는 코어 시스템.  
관리자 관리, 메뉴 관리, 인증, 시스템 설정 등 공통 기능을 제공한다.

## 기술 스택

| 영역 | 기술 |
|------|------|
| Frontend | Next.js 15 (App Router) · TypeScript · Tailwind CSS · shadcn/ui |
| 서버 상태 | @tanstack/react-query |
| 클라이언트 상태 | Zustand |
| HTTP 클라이언트 | Axios |
| Backend | FastAPI · SQLAlchemy (async) · Alembic |
| DB | PostgreSQL |
| 인증 | Keycloak (OIDC) |
| 컨테이너 | Docker Compose |

## 프로젝트 구조

```
core-project/
├── frontend/             # Next.js 앱
│   └── src/
│       ├── app/          # App Router (pages + API Route Handlers)
│       ├── components/   # UI 컴포넌트
│       ├── hooks/        # useQuery / useMutation 기반 훅
│       ├── stores/       # Zustand 스토어
│       ├── lib/          # axios 인스턴스, query-keys, API 함수
│       └── providers/    # QueryProvider, AuthProvider
├── backend/              # FastAPI 앱
│   └── app/
│       ├── api/v1/       # 라우터 및 엔드포인트
│       ├── core/         # 설정, DB, Keycloak 클라이언트
│       ├── models/       # SQLAlchemy 모델
│       ├── schemas/      # Pydantic 스키마
│       └── services/     # 비즈니스 로직
├── docs/
│   ├── plans/            # 기획서 원본
│   └── specs/            # 슬라이스별 스펙 (active / archive)
└── docker-compose.yml    # Keycloak + PostgreSQL
```

## 주요 기능

- **인증** — Keycloak OIDC 로그인, JWT httpOnly 쿠키, Access/Refresh Token 자동 갱신
- **관리자 관리** — 관리자 계정 CRUD, 역할 변경(super-admin / admin), 비밀번호 초기화, 감사 로그
- **메뉴 관리** — 계층형 메뉴 트리 CRUD, 역할별 노출 설정, 순서 변경, 사이드바 자동 반영
- **시스템 설정** — 서비스명·언어·타임존 등 공통 설정 관리, 시스템 전체 감사 로그 조회

## 시작하기

### 사전 요구사항

- Docker & Docker Compose
- Node.js 20+
- Python 3.11+
- uv (`pip install uv`)

### 1. 인프라 실행

```bash
docker compose up -d
```

Keycloak: http://localhost:8080 (admin / admin)  
PostgreSQL: localhost:5432 (postgres / password)

### 2. Keycloak 설정

Keycloak Admin Console에서 아래 설정을 완료하세요.

**Realm 생성**
- Realm 이름: `core`

**클라이언트 생성**

| Client ID | Type | 용도 |
|-----------|------|------|
| `core-frontend` | Public | 브라우저 로그인 (PKCE) |
| `core-backend` | Confidential | 백엔드 토큰 검증 |
| `core-admin` | Confidential + Service Account | Keycloak Admin API |

**Realm Role 생성**
- `super-admin`
- `admin`

### 3. 환경변수 설정

**backend/.env**
```env
DATABASE_URL=postgresql+asyncpg://postgres:password@localhost:5432/core_db
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=core
KEYCLOAK_CLIENT_ID=core-backend
KEYCLOAK_CLIENT_SECRET=<core-backend secret>
KEYCLOAK_ADMIN_CLIENT_ID=core-admin
KEYCLOAK_ADMIN_CLIENT_SECRET=<core-admin secret>
```

**frontend/.env.local**
```env
NEXT_PUBLIC_KEYCLOAK_URL=http://localhost:8080
NEXT_PUBLIC_KEYCLOAK_REALM=core
NEXT_PUBLIC_KEYCLOAK_CLIENT_ID=core-frontend
NEXT_PUBLIC_APP_URL=http://localhost:3000
BACKEND_URL=http://localhost:8000
```

### 4. Backend 실행

```bash
cd backend
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload
```

### 5. Frontend 실행

```bash
cd frontend
npm install
npm run dev
```

http://localhost:3000 에서 확인

## 개발 명령어

```bash
# 린트
cd frontend && npm run lint
cd backend && ruff check .

# 타입 체크
cd frontend && npm run type-check
cd backend && mypy app

# 테스트
cd frontend && npm test
cd backend && pytest

# E2E 테스트
cd frontend && npx playwright test

# 빌드
cd frontend && npm run build
```

## 인증 흐름

```
브라우저 → /login → Keycloak 로그인 페이지
         ← redirect /auth/callback?code=...
         → Next.js Route Handler: code → token 교환
         → access_token / refresh_token → httpOnly 쿠키 저장
         → 이후 모든 API 요청: Next.js Route Handler 경유 (Bearer token 주입)
         → 401 응답 시: /api/auth/refresh → 토큰 갱신 → 원래 요청 retry
```

## 아키텍처 결정 기록

- **토큰을 httpOnly 쿠키에 저장** — XSS 방어, 브라우저 JS에서 직접 접근 불가
- **Next.js Route Handler 프록시 패턴** — 프론트엔드가 백엔드를 직접 호출하지 않고 Next.js API를 경유, 토큰 주입 중앙화
- **두 개의 감사 로그 테이블** — `admin_audit_logs`(관리자 CRUD 전용 상세 기록) + `audit_logs`(시스템 전체 통합 기록), 관리자 액션은 양쪽에 동시 기록
- **Keycloak 역할은 Realm Role 기준** — Client Role 아닌 Realm Role로 관리하여 여러 서비스에서 공유 가능
