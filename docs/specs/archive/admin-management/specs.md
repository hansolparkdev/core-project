# admin-management -- 기능 스펙

## 개요

슈퍼관리자가 관리자 계정을 생성/수정/삭제/역할변경하고, 모든 관리자가 본인 프로필을 조회/수정할 수 있는 관리자 관리 시스템이다. Keycloak Admin API와 PostgreSQL을 동기화하여 운영한다.

## 기능 요구사항

### 백엔드 (FastAPI)

- [ ] Keycloak Admin API 클라이언트 (Service Account 기반 인증)
- [ ] 관리자 목록 조회 (검색, 페이지네이션)
- [ ] 관리자 상세 조회
- [ ] 관리자 계정 생성 (Keycloak 사용자 생성 + DB 저장, super-admin 전용)
- [ ] 관리자 계정 수정 (이름, 이메일 등, super-admin 전용)
- [ ] 관리자 계정 비활성화 (super-admin 전용)
- [ ] 관리자 계정 삭제 (Keycloak 사용자 삭제 + DB 삭제, super-admin 전용)
- [ ] 역할 부여/변경 (Keycloak Role 매핑 + DB 갱신, super-admin 전용)
- [ ] 비밀번호 초기화 (Keycloak Admin API, super-admin 전용)
- [ ] 본인 프로필 조회 (모든 관리자)
- [ ] 본인 프로필 수정 (이름, 이메일, 모든 관리자)
- [ ] 감사 로그 기록 (관리자 생성/수정/삭제/역할변경 이력)
- [ ] 감사 로그 조회 (super-admin 전용)

### 프론트엔드 (Next.js)

- [ ] 관리자 목록 페이지 (테이블, 검색, 페이지네이션)
- [ ] 관리자 생성 다이얼로그 (super-admin만 표시)
- [ ] 관리자 상세/수정 다이얼로그
- [ ] 관리자 삭제 확인 다이얼로그 (super-admin만 표시)
- [ ] 역할 변경 셀렉트 (super-admin만 사용)
- [ ] 비밀번호 초기화 버튼 (super-admin만 표시)
- [ ] 본인 프로필 페이지 (조회/수정)
- [ ] 권한 기반 UI 제어 (역할에 따라 버튼/메뉴 표시/숨김)

## API 인터페이스

### 백엔드 엔드포인트

```
GET    /api/v1/admins                 -- 관리자 목록 조회 (super-admin 전용)
POST   /api/v1/admins                 -- 관리자 생성 (super-admin 전용)
GET    /api/v1/admins/{admin_id}      -- 관리자 상세 조회 (super-admin 전용)
PUT    /api/v1/admins/{admin_id}      -- 관리자 수정 (super-admin 전용)
DELETE /api/v1/admins/{admin_id}      -- 관리자 삭제 (super-admin 전용)
PUT    /api/v1/admins/{admin_id}/role -- 역할 변경 (super-admin 전용)
POST   /api/v1/admins/{admin_id}/reset-password -- 비밀번호 초기화 (super-admin 전용)
GET    /api/v1/profile/me             -- 본인 프로필 조회 (모든 관리자)
PUT    /api/v1/profile/me             -- 본인 프로필 수정 (모든 관리자)
GET    /api/v1/admins/audit-logs      -- 감사 로그 조회 (super-admin 전용)
```

### GET /api/v1/admins

인증 필수. super-admin 역할만 접근 가능. 관리자 목록을 페이지네이션하여 조회한다.

**Query Parameters:**
- `page` (int, default: 1)
- `size` (int, default: 20)
- `search` (string, optional) -- 이름 또는 이메일 부분 일치 검색
- `status` (string, optional) -- active/inactive 필터
- `role` (string, optional) -- 역할 필터

**Response 200:**
```json
{
  "items": [
    {
      "id": "uuid",
      "keycloak_sub": "keycloak-user-uuid",
      "email": "admin@example.com",
      "name": "홍길동",
      "role": "admin",
      "status": "active",
      "last_login_at": "2026-04-07T09:00:00Z",
      "created_at": "2026-01-01T00:00:00Z"
    }
  ],
  "total": 50,
  "page": 1,
  "size": 20
}
```

### POST /api/v1/admins

인증 필수. super-admin 역할만 접근 가능. Keycloak에 사용자를 생성하고 DB에 메타데이터를 저장한다.

**Request Body:**
```json
{
  "email": "new-admin@example.com",
  "name": "김관리",
  "role": "admin",
  "temporary_password": "temp1234!"
}
```

**Response 201:**
```json
{
  "id": "uuid",
  "keycloak_sub": "keycloak-user-uuid",
  "email": "new-admin@example.com",
  "name": "김관리",
  "role": "admin",
  "status": "active",
  "created_at": "2026-04-07T09:00:00Z"
}
```

**Error 409:** 이미 존재하는 이메일

### GET /api/v1/admins/{admin_id}

인증 필수. super-admin 역할만 접근 가능. 특정 관리자의 상세 정보를 조회한다.

**Response 200:**
```json
{
  "id": "uuid",
  "keycloak_sub": "keycloak-user-uuid",
  "email": "admin@example.com",
  "name": "홍길동",
  "role": "admin",
  "status": "active",
  "last_login_at": "2026-04-07T09:00:00Z",
  "created_at": "2026-01-01T00:00:00Z",
  "updated_at": "2026-04-07T09:00:00Z"
}
```

**Error 404:** 관리자를 찾을 수 없음

### PUT /api/v1/admins/{admin_id}

인증 필수. super-admin 역할만 접근 가능. 관리자 정보를 수정한다. Keycloak과 DB를 동시에 갱신한다.

**Request Body:**
```json
{
  "name": "홍길동(수정)",
  "email": "updated@example.com",
  "status": "active"
}
```

**Response 200:** 수정된 관리자 정보 (GET 상세와 동일 형식)

**Error 404:** 관리자를 찾을 수 없음
**Error 409:** 이메일 중복

### DELETE /api/v1/admins/{admin_id}

인증 필수. super-admin 역할만 접근 가능. Keycloak에서 사용자를 삭제하고 DB에서도 삭제한다. 자기 자신은 삭제할 수 없다.

**Response 204:** No Content

**Error 400:** 자기 자신 삭제 시도
**Error 404:** 관리자를 찾을 수 없음

### PUT /api/v1/admins/{admin_id}/role

인증 필수. super-admin 역할만 접근 가능. 관리자의 역할을 변경한다. Keycloak Role 매핑과 DB를 동시에 갱신한다.

**Request Body:**
```json
{
  "role": "super-admin"
}
```

**Response 200:**
```json
{
  "id": "uuid",
  "role": "super-admin",
  "updated": true
}
```

**Error 400:** 자기 자신의 역할 변경 시도
**Error 404:** 관리자를 찾을 수 없음

### POST /api/v1/admins/{admin_id}/reset-password

인증 필수. super-admin 역할만 접근 가능. Keycloak Admin API를 통해 임시 비밀번호를 설정한다.

**Request Body:**
```json
{
  "temporary_password": "newTemp1234!"
}
```

**Response 200:**
```json
{
  "reset": true
}
```

**Error 404:** 관리자를 찾을 수 없음

### GET /api/v1/profile/me

인증 필수. 모든 관리자 접근 가능. 현재 로그인한 사용자의 프로필을 조회한다.

**Response 200:**
```json
{
  "id": "uuid",
  "keycloak_sub": "keycloak-user-uuid",
  "email": "admin@example.com",
  "name": "홍길동",
  "role": "admin",
  "status": "active",
  "last_login_at": "2026-04-07T09:00:00Z",
  "created_at": "2026-01-01T00:00:00Z"
}
```

### PUT /api/v1/profile/me

인증 필수. 모든 관리자 접근 가능. 본인 프로필의 이름, 이메일을 수정한다. Keycloak과 DB를 동시에 갱신한다.

**Request Body:**
```json
{
  "name": "홍길동(수정)",
  "email": "updated@example.com"
}
```

**Response 200:** 수정된 프로필 정보 (GET profile/me와 동일 형식)

**Error 409:** 이메일 중복

### GET /api/v1/admins/audit-logs

인증 필수. super-admin 역할만 접근 가능. 관리자 관련 감사 로그를 조회한다.

**Query Parameters:**
- `page` (int, default: 1)
- `size` (int, default: 20)
- `target_admin_id` (uuid, optional) -- 특정 대상 관리자 필터
- `action` (string, optional) -- 액션 필터 (created, updated, deleted, role_changed, password_reset)

**Response 200:**
```json
{
  "items": [
    {
      "id": "uuid",
      "actor_id": "uuid",
      "actor_email": "superadmin@example.com",
      "target_admin_id": "uuid",
      "target_admin_email": "admin@example.com",
      "action": "created",
      "details": {"role": "admin"},
      "created_at": "2026-04-07T09:00:00Z"
    }
  ],
  "total": 100,
  "page": 1,
  "size": 20
}
```

## DB 스키마

### admin_users 테이블 (기존 -- auth 슬라이스에서 생성됨)

이 슬라이스에서는 기존 admin_users 테이블을 그대로 사용한다. 스키마 변경 없음.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| id | UUID (PK) | 내부 관리자 ID |
| keycloak_sub | VARCHAR(255) UNIQUE NOT NULL | Keycloak user ID |
| email | VARCHAR(255) NOT NULL | 이메일 |
| name | VARCHAR(100) NOT NULL | 이름 |
| role | VARCHAR(50) NOT NULL | 역할 (super-admin, admin) |
| status | VARCHAR(20) NOT NULL DEFAULT 'active' | 상태 (active, inactive) |
| last_login_at | TIMESTAMP WITH TIME ZONE | 마지막 로그인 시각 |
| created_at | TIMESTAMP WITH TIME ZONE NOT NULL | 생성 시각 |
| updated_at | TIMESTAMP WITH TIME ZONE NOT NULL | 수정 시각 |

### admin_audit_logs 테이블 (신규)

| 컬럼 | 타입 | 설명 |
|---|---|---|
| id | UUID (PK) | 감사 로그 ID |
| actor_id | UUID (FK -> admin_users.id) NOT NULL | 액션 수행자 ID |
| target_admin_id | UUID (FK -> admin_users.id) NULL | 대상 관리자 ID (삭제 시 NULL 가능) |
| action | VARCHAR(50) NOT NULL | 액션 유형 (created, updated, deleted, role_changed, password_reset) |
| details | JSONB | 변경 상세 (변경 전/후 값 등) |
| created_at | TIMESTAMP WITH TIME ZONE NOT NULL | 발생 시각 |

## 상태 관리

### 백엔드
- Keycloak Admin API 토큰 캐시 (Service Account token, TTL 기반)
- 관리자 CRUD 작업 시 Keycloak-DB 트랜잭션 정합성 관리

### 프론트엔드
- 관리자 목록 상태 (검색어, 페이지, 필터)
- 관리자 상세/수정 다이얼로그 열림/닫힘 상태
- 본인 프로필 데이터
- 낙관적 업데이트 없음 (서버 응답 후 상태 갱신)

## 비기능 요구사항

- 성능: 관리자 목록 조회는 페이지네이션 필수 (최대 100건/페이지)
- 성능: Keycloak Admin API 토큰은 캐싱하여 재사용 (TTL 기반, 만료 전 갱신)
- 보안: super-admin 전용 엔드포인트는 백엔드에서 역할 검증 필수 (프론트엔드 UI 숨김만으로는 불충분)
- 보안: 자기 자신 삭제/역할변경 방지 (백엔드 검증)
- 보안: Keycloak Admin API 호출 시 Service Account 사용 (사용자 토큰 직접 사용 금지)
- 정합성: Keycloak-DB 간 데이터 동기화 실패 시 롤백 처리
- 확장성: 권한 기반 UI 제어는 역할 목록 기반으로 설계하여 추후 역할 추가 시 확장 용이
