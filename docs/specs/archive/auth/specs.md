# auth -- 기능 스펙

## 개요

Keycloak 기반 인증/인가 시스템으로, FastAPI 백엔드는 토큰 검증과 로그인 이력 관리를 담당하고 Next.js 프론트엔드는 Keycloak 로그인 페이지로 리다이렉트하여 인증을 처리한다.

## 기능 요구사항

### 백엔드 (FastAPI)

- [ ] Keycloak OIDC 설정 관리 (realm, client_id, JWKS URL 등)
- [ ] Keycloak 발급 JWT 토큰 검증 (JWKS 기반 공개키 검증)
- [ ] JWKS 공개키 캐싱 (매 요청마다 Keycloak에 요청하지 않도록)
- [ ] 토큰에서 사용자 정보 추출 (sub, email, realm_roles)
- [ ] 역할 기반 접근 제어 (super-admin, admin)
- [ ] 관리자 정보 동기화 -- 최초 토큰 검증 시 DB에 관리자 레코드 자동 생성/갱신
- [ ] 로그인 이력 기록 (성공/실패, IP, timestamp)
- [ ] 현재 사용자 정보 조회 API
- [ ] 로그인 이력 조회 API (super-admin 전용)
- [ ] Keycloak 로그아웃 URL 반환 API

### 프론트엔드 (Next.js)

- [ ] Keycloak 로그인 페이지로 리다이렉트
- [ ] Keycloak 콜백 처리 (authorization code -> 토큰 교환)
- [ ] 토큰 저장 (httpOnly cookie 또는 메모리)
- [ ] 토큰 갱신 (refresh token 사용)
- [ ] 로그아웃 처리 (Keycloak 세션 종료 + 로컬 토큰 삭제)
- [ ] 인증 상태 관리 (로그인/비로그인 구분)
- [ ] 보호된 라우트 미들웨어 (미인증 시 로그인 페이지로 리다이렉트)
- [ ] 비밀번호 재설정 -- Keycloak 비밀번호 재설정 페이지로 리다이렉트

### 인프라

- [ ] Docker Compose 파일 (Keycloak + PostgreSQL)
- [ ] Keycloak realm/client 초기 설정 가이드

## API 인터페이스

### 백엔드 엔드포인트

```
GET  /api/v1/auth/me              -- 현재 사용자 정보 조회
POST /api/v1/auth/login-history    -- 로그인 이력 기록 (프론트엔드 콜백에서 호출)
GET  /api/v1/auth/login-history    -- 로그인 이력 조회 (super-admin 전용)
GET  /api/v1/auth/logout-url       -- Keycloak 로그아웃 URL 반환
```

### GET /api/v1/auth/me

인증 필수. Authorization 헤더의 Bearer 토큰에서 사용자 정보를 추출하여 반환한다.

**Response 200:**
```json
{
  "id": "uuid",
  "keycloak_sub": "keycloak-user-uuid",
  "email": "admin@example.com",
  "name": "홍길동",
  "role": "super-admin",
  "status": "active",
  "last_login_at": "2026-04-07T09:00:00Z"
}
```

### POST /api/v1/auth/login-history

인증 필수. 프론트엔드가 Keycloak 콜백 처리 후 호출하여 로그인 성공 이력을 기록한다.

**Request Body:**
```json
{
  "ip_address": "192.168.1.1",
  "user_agent": "Mozilla/5.0 ..."
}
```

**Response 201:**
```json
{
  "id": "uuid",
  "recorded": true
}
```

### GET /api/v1/auth/login-history

인증 필수. super-admin 역할만 접근 가능. 로그인 이력을 페이지네이션하여 조회한다.

**Query Parameters:**
- `page` (int, default: 1)
- `size` (int, default: 20)
- `user_id` (uuid, optional) -- 특정 사용자 필터

**Response 200:**
```json
{
  "items": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "user_email": "admin@example.com",
      "ip_address": "192.168.1.1",
      "user_agent": "Mozilla/5.0 ...",
      "success": true,
      "created_at": "2026-04-07T09:00:00Z"
    }
  ],
  "total": 100,
  "page": 1,
  "size": 20
}
```

### GET /api/v1/auth/logout-url

인증 필수. Keycloak 로그아웃 엔드포인트 URL을 반환한다. 프론트엔드는 이 URL로 리다이렉트하여 Keycloak 세션을 종료한다.

**Query Parameters:**
- `redirect_uri` (string, optional) -- 로그아웃 후 리다이렉트 URL

**Response 200:**
```json
{
  "logout_url": "https://keycloak.example.com/realms/core/protocol/openid-connect/logout?..."
}
```

## DB 스키마

### admin_users 테이블

| 컬럼 | 타입 | 설명 |
|---|---|---|
| id | UUID (PK) | 내부 관리자 ID |
| keycloak_sub | VARCHAR(255) UNIQUE NOT NULL | Keycloak user ID (sub claim) |
| email | VARCHAR(255) NOT NULL | 이메일 |
| name | VARCHAR(100) NOT NULL | 이름 |
| role | VARCHAR(50) NOT NULL | 역할 (super-admin, admin) |
| status | VARCHAR(20) NOT NULL DEFAULT 'active' | 상태 (active, inactive) |
| last_login_at | TIMESTAMP WITH TIME ZONE | 마지막 로그인 시각 |
| created_at | TIMESTAMP WITH TIME ZONE NOT NULL | 생성 시각 |
| updated_at | TIMESTAMP WITH TIME ZONE NOT NULL | 수정 시각 |

### login_histories 테이블

| 컬럼 | 타입 | 설명 |
|---|---|---|
| id | UUID (PK) | 이력 ID |
| user_id | UUID (FK -> admin_users.id) NOT NULL | 관리자 ID |
| ip_address | VARCHAR(45) NOT NULL | 접속 IP |
| user_agent | VARCHAR(500) | 브라우저 정보 |
| success | BOOLEAN NOT NULL DEFAULT true | 성공/실패 여부 |
| created_at | TIMESTAMP WITH TIME ZONE NOT NULL | 접속 시각 |

## 상태 관리

### 백엔드
- JWKS 공개키 캐시 (메모리, TTL 기반)
- Keycloak OIDC 설정 (환경변수 기반)

### 프론트엔드
- 인증 토큰 (access_token, refresh_token) -- httpOnly cookie
- 현재 사용자 정보 -- React Context 또는 zustand
- 인증 상태 (authenticated / unauthenticated / loading)

## 비기능 요구사항

- 성능: JWKS 공개키는 캐싱하여 Keycloak 호출 최소화 (TTL 5분)
- 성능: 로그인 이력 조회는 페이지네이션 필수 (최대 100건/페이지)
- 보안: 토큰은 httpOnly cookie에 저장하여 XSS 방지
- 보안: CSRF 토큰 또는 SameSite=Strict 적용
- 보안: 토큰 만료 시 자동 갱신 (refresh token rotation)
- 보안: Keycloak JWKS 엔드포인트는 HTTPS 필수 (운영 환경)
- 가용성: Keycloak 장애 시 캐싱된 JWKS로 토큰 검증 지속 가능
