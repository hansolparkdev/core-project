# system-settings -- 기능 스펙

## 개요

슈퍼관리자 전용 시스템 환경설정 관리 및 감사 로그 조회 기능으로, 키-값 기반 설정 CRUD와 관리자 활동 이력 검색/필터/페이지네이션을 제공한다.

## 기능 요구사항

### 백엔드 (FastAPI)

- [ ] 시스템 설정 전체 조회 API (슈퍼관리자 전용)
- [ ] 시스템 설정 단건 수정 API (슈퍼관리자 전용)
- [ ] 시스템 설정 일괄 수정 API (슈퍼관리자 전용)
- [ ] 감사 로그 조회 API (슈퍼관리자 전용, 검색/필터/페이지네이션)
- [ ] 감사 로그 기록 유틸 -- 설정 변경 시 자동 기록
- [ ] 감사 로그 카테고리별 필터 (login, account, role, settings)

### 프론트엔드 (Next.js)

- [ ] 시스템 설정 페이지 -- 키-값 편집 폼 (shadcn/ui 기반)
- [ ] 시스템 설정 저장 -- 변경된 항목만 일괄 저장
- [ ] 감사 로그 페이지 -- 데이터 테이블 (shadcn/ui DataTable)
- [ ] 감사 로그 검색 -- 텍스트 검색 (actor_email, description)
- [ ] 감사 로그 필터 -- 카테고리, 날짜 범위
- [ ] 감사 로그 페이지네이션 -- 페이지 단위 탐색

## API 인터페이스

### 백엔드 엔드포인트

```
GET    /api/v1/system-settings              -- 시스템 설정 전체 조회
PUT    /api/v1/system-settings/:key         -- 시스템 설정 단건 수정
PATCH  /api/v1/system-settings              -- 시스템 설정 일괄 수정
GET    /api/v1/audit-logs                   -- 감사 로그 조회
```

### GET /api/v1/system-settings

인증 필수. super-admin 역할만 접근 가능.

**Response 200:**
```json
{
  "items": [
    {
      "key": "site_name",
      "value": "Core Admin",
      "description": "서비스 이름",
      "updated_at": "2026-04-07T09:00:00Z",
      "updated_by": "admin@example.com"
    },
    {
      "key": "default_language",
      "value": "ko",
      "description": "기본 언어",
      "updated_at": "2026-04-07T09:00:00Z",
      "updated_by": "admin@example.com"
    }
  ]
}
```

### PUT /api/v1/system-settings/:key

인증 필수. super-admin 역할만 접근 가능. 단일 설정 값을 수정한다.

**Request Body:**
```json
{
  "value": "새 서비스명"
}
```

**Response 200:**
```json
{
  "key": "site_name",
  "value": "새 서비스명",
  "description": "서비스 이름",
  "updated_at": "2026-04-07T09:01:00Z",
  "updated_by": "admin@example.com"
}
```

### PATCH /api/v1/system-settings

인증 필수. super-admin 역할만 접근 가능. 여러 설정을 한 번에 수정한다.

**Request Body:**
```json
{
  "settings": [
    { "key": "site_name", "value": "새 서비스명" },
    { "key": "default_language", "value": "en" }
  ]
}
```

**Response 200:**
```json
{
  "updated": 2,
  "items": [
    {
      "key": "site_name",
      "value": "새 서비스명",
      "description": "서비스 이름",
      "updated_at": "2026-04-07T09:01:00Z",
      "updated_by": "admin@example.com"
    },
    {
      "key": "default_language",
      "value": "en",
      "description": "기본 언어",
      "updated_at": "2026-04-07T09:01:00Z",
      "updated_by": "admin@example.com"
    }
  ]
}
```

### GET /api/v1/audit-logs

인증 필수. super-admin 역할만 접근 가능. 감사 로그를 페이지네이션하여 조회한다.

**Query Parameters:**
- `page` (int, default: 1)
- `size` (int, default: 20, max: 100)
- `category` (string, optional) -- 필터: login, account, role, settings
- `search` (string, optional) -- actor_email, description 텍스트 검색
- `date_from` (datetime, optional) -- 시작 일시
- `date_to` (datetime, optional) -- 종료 일시

**Response 200:**
```json
{
  "items": [
    {
      "id": "uuid",
      "category": "login",
      "action": "login_success",
      "actor_id": "uuid",
      "actor_email": "admin@example.com",
      "target_type": "admin_user",
      "target_id": "uuid",
      "description": "관리자 로그인 성공",
      "metadata": { "ip_address": "192.168.1.1" },
      "created_at": "2026-04-07T09:00:00Z"
    }
  ],
  "total": 150,
  "page": 1,
  "size": 20
}
```

## DB 스키마

### system_settings 테이블

| 컬럼 | 타입 | 설명 |
|---|---|---|
| key | VARCHAR(100) (PK) | 설정 키 |
| value | TEXT NOT NULL | 설정 값 |
| description | VARCHAR(500) | 설정 설명 |
| updated_at | TIMESTAMP WITH TIME ZONE NOT NULL | 수정 시각 |
| updated_by | UUID (FK -> admin_users.id) | 수정한 관리자 ID |

### audit_logs 테이블

| 컬럼 | 타입 | 설명 |
|---|---|---|
| id | UUID (PK) | 로그 ID |
| category | VARCHAR(50) NOT NULL | 카테고리 (login, account, role, settings) |
| action | VARCHAR(100) NOT NULL | 액션 (login_success, login_failure, user_created, user_updated, user_deleted, role_changed, setting_updated) |
| actor_id | UUID (FK -> admin_users.id) | 수행 관리자 ID |
| actor_email | VARCHAR(255) NOT NULL | 수행 관리자 이메일 (비정규화, 조회 편의) |
| target_type | VARCHAR(50) | 대상 엔티티 타입 (admin_user, system_setting) |
| target_id | VARCHAR(255) | 대상 엔티티 ID |
| description | TEXT | 상세 설명 |
| metadata | JSONB | 추가 메타데이터 (ip_address, old_value, new_value 등) |
| created_at | TIMESTAMP WITH TIME ZONE NOT NULL | 기록 시각 |

**인덱스:**
- `ix_audit_logs_category` -- category 컬럼
- `ix_audit_logs_actor_id` -- actor_id 컬럼
- `ix_audit_logs_created_at` -- created_at 컬럼 (정렬/범위 검색)
- `ix_audit_logs_actor_email` -- actor_email 컬럼 (검색)

### 시스템 설정 초기 데이터 (seed)

| key | value | description |
|---|---|---|
| site_name | Core Admin | 서비스 이름 |
| site_logo_url | (빈 문자열) | 로고 이미지 URL |
| default_language | ko | 기본 언어 |
| timezone | Asia/Seoul | 기본 타임존 |

## 상태 관리

### 백엔드
- 시스템 설정은 DB 단일 소스 -- 캐싱 없음 (읽기 빈도 낮음)
- 감사 로그는 append-only -- 수정/삭제 불가

### 프론트엔드
- 시스템 설정 폼 상태 -- 로컬 state (수정 중인 값)
- 원본 값과 비교하여 변경된 항목만 저장 요청
- 감사 로그 검색/필터 상태 -- URL query params 동기화
- 페이지네이션 상태 -- URL query params 동기화

## 비기능 요구사항

- 성능: 감사 로그 조회 시 인덱스 활용 (category, created_at, actor_email)
- 성능: 감사 로그 페이지네이션 필수 (최대 100건/페이지)
- 보안: 슈퍼관리자 전용 -- require_role("super-admin") 의존성 사용
- 보안: 감사 로그는 수정/삭제 API 없음 (append-only)
- 보안: 시스템 설정 변경 시 감사 로그 자동 기록
- 데이터 무결성: 시스템 설정 key는 seed에서 정의된 항목만 허용 (임의 key 추가 불가)
