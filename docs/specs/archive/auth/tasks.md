# auth -- 태스크

## Layer 1: Infra

- [x] `docker-compose.yml` -- Keycloak + PostgreSQL 컨테이너 정의 (프로젝트 루트)

## Layer 2: Foundation

- [x] `backend/app/core/config.py` -- (수정) Keycloak 관련 설정 추가 (KEYCLOAK_URL, REALM, CLIENT_ID, CLIENT_SECRET)
- [x] `backend/app/core/keycloak.py` -- JWKS 공개키 캐싱 클라이언트, JWT 토큰 검증 함수
- [x] `backend/app/schemas/pagination.py` -- 페이지네이션 공통 스키마 (PaginatedResponse)

## Layer 3: Domain

- [x] `backend/app/models/admin_user.py` -- AdminUser SQLAlchemy 모델
- [x] `backend/app/models/login_history.py` -- LoginHistory SQLAlchemy 모델
- [x] `backend/app/schemas/auth.py` -- 인증 관련 Pydantic 스키마 (UserResponse, LoginHistoryCreate, LoginHistoryResponse, LogoutUrlResponse)
- [x] `backend/alembic/versions/xxxx_create_auth_tables.py` -- admin_users, login_histories 테이블 마이그레이션

## Layer 4: Feature (Backend)

- [x] `backend/app/services/auth_service.py` -- 사용자 동기화, 로그인 이력 기록/조회 비즈니스 로직
- [x] `backend/app/api/v1/deps.py` -- 인증 의존성 (get_current_user, require_role)
- [x] `backend/app/api/v1/endpoints/auth.py` -- /auth/* 엔드포인트 (me, login-history, logout-url)
- [x] `backend/app/api/v1/router.py` -- v1 라우터에 auth 엔드포인트 등록
- [x] `backend/app/main.py` -- (수정) v1 라우터 include

## Layer 5: Feature (Frontend)

- [x] `frontend/src/lib/keycloak.ts` -- Keycloak OIDC 설정, authorize/logout/token URL 빌더
- [x] `frontend/src/lib/tokens.ts` -- httpOnly cookie 기반 토큰 읽기/쓰기 유틸 (서버 사이드)
- [x] `frontend/src/lib/auth-api.ts` -- FastAPI 인증 API 호출 함수 (me, login-history, logout-url)
- [x] `frontend/src/providers/auth-provider.tsx` -- AuthContext Provider (인증 상태 관리)
- [x] `frontend/src/hooks/use-auth.ts` -- useAuth 훅 (AuthContext 소비)

## Layer 6: UI

- [x] `frontend/src/components/auth/login-button.tsx` -- Keycloak 로그인 리다이렉트 버튼
- [x] `frontend/src/components/auth/logout-button.tsx` -- 로그아웃 버튼
- [x] `frontend/src/app/login/page.tsx` -- 로그인 페이지 (중앙 카드 레이아웃)
- [x] `frontend/src/app/auth/callback/page.tsx` -- Keycloak 콜백 처리 (code -> 토큰 교환)
- [x] `frontend/src/app/(protected)/layout.tsx` -- 보호된 라우트 레이아웃 (미인증 시 리다이렉트)
- [x] `frontend/src/proxy.ts` -- Next.js Proxy (토큰 검증, 리다이렉트; Next.js 16에서 middleware.ts → proxy.ts로 이름 변경)

## Layer 7: Test

- [x] `backend/tests/test_keycloak.py` -- JWKS 캐싱, 토큰 검증 단위 테스트
- [x] `backend/tests/test_auth_service.py` -- 사용자 동기화, 로그인 이력 서비스 테스트
- [x] `backend/tests/test_auth_endpoints.py` -- /auth/* 엔드포인트 통합 테스트
- [x] `frontend/src/__tests__/auth-provider.test.tsx` -- AuthProvider 단위 테스트
- [x] `frontend/src/__tests__/middleware.test.ts` -- 미들웨어 단위 테스트
