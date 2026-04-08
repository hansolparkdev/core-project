# auth -- 설계

## 디자인 출처

기획 기반 추론 (디자인 산출물 없음)

## 인증 흐름

```
[사용자] --> [Next.js] --> [Keycloak 로그인 페이지]
                              |
                        (인증 성공)
                              |
                    [Keycloak 콜백 -> Next.js]
                              |
                   (authorization code 수신)
                              |
              [Next.js 서버] --> [Keycloak 토큰 엔드포인트]
                              |
                   (access_token + refresh_token 수신)
                              |
              [Next.js 서버] --> httpOnly cookie에 토큰 저장
                              |
              [Next.js 서버] --> [FastAPI /auth/login-history] 호출
                              |
                        [정상 응답 반환]
```

## 백엔드 컴포넌트 구조

```
app/
├── core/
│   ├── config.py          -- (기존) Settings에 Keycloak 설정 추가
│   ├── database.py        -- (기존) 변경 없음
│   └── keycloak.py        -- Keycloak JWKS 클라이언트, 토큰 검증 로직
├── models/
│   ├── __init__.py
│   ├── admin_user.py      -- AdminUser SQLAlchemy 모델
│   └── login_history.py   -- LoginHistory SQLAlchemy 모델
├── schemas/
│   ├── __init__.py
│   ├── auth.py            -- 인증 관련 Pydantic 스키마
│   └── pagination.py      -- 페이지네이션 공통 스키마
├── services/
│   ├── __init__.py
│   ├── auth_service.py    -- 사용자 동기화, 로그인 이력 기록/조회
│   └── __init__.py
├── api/
│   └── v1/
│       ├── __init__.py
│       ├── router.py      -- v1 라우터 등록
│       ├── deps.py        -- 공통 의존성 (get_current_user, require_role)
│       └── endpoints/
│           └── auth.py    -- /auth/* 엔드포인트
└── main.py                -- (기존) v1 라우터 등록 추가
```

## 프론트엔드 컴포넌트 구조

```
src/
├── app/
│   ├── login/
│   │   └── page.tsx            -- 로그인 페이지 (Keycloak 리다이렉트 버튼)
│   ├── auth/
│   │   └── callback/
│   │       └── page.tsx        -- Keycloak 콜백 처리 페이지
│   └── (protected)/
│       └── layout.tsx          -- 인증 필요 레이아웃 (보호된 라우트 래퍼)
├── lib/
│   ├── keycloak.ts             -- Keycloak OIDC 설정, URL 빌더
│   ├── auth-api.ts             -- FastAPI 인증 API 호출 함수
│   └── tokens.ts               -- 토큰 쿠키 읽기/쓰기 유틸
├── hooks/
│   └── use-auth.ts             -- 인증 상태 훅 (Context 기반)
├── providers/
│   └── auth-provider.tsx       -- AuthContext Provider
├── components/
│   └── auth/
│       ├── login-button.tsx    -- Keycloak 로그인 버튼
│       └── logout-button.tsx   -- 로그아웃 버튼
└── middleware.ts               -- Next.js 미들웨어 (토큰 검증, 리다이렉트)
```

## 디자인 토큰

디자인 산출물이 없으므로 범용적 기본값을 사용한다. 나중에 디자인 시스템 도입 시 교체 가능하도록 CSS 변수 기반으로 구성한다.

- 색상: Tailwind CSS 기본 팔레트 사용
- 간격: Tailwind CSS 기본 spacing scale
- 타이포그래피: Tailwind CSS 기본 font-size scale
- 로그인 페이지: 중앙 정렬 카드 레이아웃

## 레이아웃 구조

### 로그인 페이지 (/login)

```
+------------------------------------------+
|              로고 + 프로젝트명              |
|                                          |
|        +------------------------+        |
|        |                        |        |
|        |   이메일/비밀번호 로그인   |        |
|        |   (Keycloak 리다이렉트)  |        |
|        |                        |        |
|        |   [ 로그인 버튼 ]        |        |
|        |                        |        |
|        |   비밀번호 찾기 링크      |        |
|        |                        |        |
|        +------------------------+        |
|                                          |
+------------------------------------------+
```

- 화면 중앙에 카드 컴포넌트 배치
- 로그인 버튼 클릭 시 Keycloak 로그인 페이지로 리다이렉트
- 비밀번호 찾기 클릭 시 Keycloak 비밀번호 재설정 페이지로 리다이렉트

### 콜백 페이지 (/auth/callback)

- 로딩 스피너 표시
- authorization code를 서버 사이드에서 토큰으로 교환
- 성공 시 대시보드로 리다이렉트
- 실패 시 로그인 페이지로 리다이렉트 (에러 메시지 포함)

## 데이터 흐름

### 로그인 플로우

1. 사용자가 `/login` 방문
2. "로그인" 버튼 클릭 -> Keycloak authorize URL로 리다이렉트
3. Keycloak에서 인증 완료 -> `/auth/callback?code=xxx` 로 리다이렉트
4. Next.js 서버에서 code -> 토큰 교환 (Keycloak token endpoint)
5. access_token, refresh_token을 httpOnly cookie에 저장
6. FastAPI `/api/v1/auth/login-history` 호출하여 로그인 이력 기록
7. 대시보드로 리다이렉트

### API 호출 플로우

1. Next.js 클라이언트가 API 호출
2. middleware.ts에서 cookie의 access_token을 Authorization 헤더에 포함
3. FastAPI deps.py의 `get_current_user`가 토큰 검증
4. Keycloak JWKS 공개키로 JWT 서명 검증
5. 토큰 payload에서 sub, email, roles 추출
6. DB에서 admin_user 조회/생성 (자동 동기화)
7. 엔드포인트 로직 실행

### 토큰 갱신 플로우

1. middleware.ts에서 access_token 만료 감지
2. refresh_token으로 Keycloak token endpoint 호출
3. 새 access_token, refresh_token 수신
4. cookie 갱신
5. 원래 요청 계속 진행

### 로그아웃 플로우

1. 사용자가 로그아웃 버튼 클릭
2. FastAPI `/api/v1/auth/logout-url` 호출하여 Keycloak 로그아웃 URL 수신
3. httpOnly cookie 삭제
4. Keycloak 로그아웃 URL로 리다이렉트
5. Keycloak 세션 종료 후 `/login`으로 리다이렉트

## 파일 구조 (생성 대상 전체)

### 인프라
- `docker-compose.yml` -- Keycloak + PostgreSQL 컨테이너 정의

### 백엔드
- `backend/app/core/keycloak.py` -- JWKS 클라이언트, 토큰 검증
- `backend/app/models/admin_user.py` -- AdminUser 모델
- `backend/app/models/login_history.py` -- LoginHistory 모델
- `backend/app/schemas/auth.py` -- 인증 스키마
- `backend/app/schemas/pagination.py` -- 페이지네이션 스키마
- `backend/app/services/auth_service.py` -- 인증 비즈니스 로직
- `backend/app/api/v1/deps.py` -- 인증 의존성
- `backend/app/api/v1/endpoints/auth.py` -- 인증 엔드포인트
- `backend/app/api/v1/router.py` -- v1 라우터
- `backend/app/core/config.py` -- (수정) Keycloak 설정 추가
- `backend/app/main.py` -- (수정) 라우터 등록

### 프론트엔드
- `frontend/src/lib/keycloak.ts` -- Keycloak OIDC 설정
- `frontend/src/lib/auth-api.ts` -- 인증 API 클라이언트
- `frontend/src/lib/tokens.ts` -- 토큰 쿠키 유틸
- `frontend/src/hooks/use-auth.ts` -- 인증 상태 훅
- `frontend/src/providers/auth-provider.tsx` -- AuthContext
- `frontend/src/components/auth/login-button.tsx` -- 로그인 버튼
- `frontend/src/components/auth/logout-button.tsx` -- 로그아웃 버튼
- `frontend/src/app/login/page.tsx` -- 로그인 페이지
- `frontend/src/app/auth/callback/page.tsx` -- 콜백 페이지
- `frontend/src/app/(protected)/layout.tsx` -- 보호 레이아웃
- `frontend/src/middleware.ts` -- Next.js 미들웨어

### Alembic 마이그레이션
- `backend/alembic/versions/xxxx_create_auth_tables.py` -- admin_users, login_histories 테이블 생성
