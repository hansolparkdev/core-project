# menu-management -- 기능 스펙

## 개요

계층형 메뉴 트리를 CRUD로 관리하고, Keycloak 역할 기반으로 메뉴 접근 권한을 제어하여 사이드바에 동적으로 렌더링하는 기능이다.

## 기능 요구사항

### 백엔드 (FastAPI)

- [ ] 메뉴 항목 생성 (이름, 경로, 아이콘, 부모 메뉴, 순서, 활성화 여부)
- [ ] 메뉴 항목 수정
- [ ] 메뉴 항목 삭제 (자식 메뉴가 있으면 삭제 불가)
- [ ] 메뉴 트리 전체 조회 (계층 구조로 반환)
- [ ] 역할별 메뉴 트리 조회 (현재 사용자 역할 기준 필터링)
- [ ] 메뉴 순서 일괄 변경 (같은 부모 내에서 순서 재배치)
- [ ] 메뉴별 접근 권한 설정 (역할 목록 지정)
- [ ] 메뉴별 접근 권한 조회

### 프론트엔드 (Next.js)

- [ ] 메뉴 트리 관리 페이지 (슈퍼관리자 전용)
- [ ] 메뉴 항목 생성/수정 폼 (모달 또는 시트)
- [ ] 메뉴 트리 시각화 (들여쓰기 기반 리스트)
- [ ] 메뉴 순서 변경 UI (위/아래 버튼 또는 드래그앤드롭)
- [ ] 메뉴별 권한 설정 UI (역할 체크박스)
- [ ] 사이드바 메뉴 컴포넌트 (역할 기반 동적 렌더링)
- [ ] 메뉴 활성화/비활성화 토글

## API 인터페이스

### 백엔드 엔드포인트

```
GET    /api/v1/menus              -- 메뉴 트리 전체 조회 (super-admin 전용)
GET    /api/v1/menus/me           -- 현재 사용자 역할 기준 메뉴 트리 조회
POST   /api/v1/menus              -- 메뉴 항목 생성 (super-admin 전용)
PATCH  /api/v1/menus/{menu_id}    -- 메뉴 항목 수정 (super-admin 전용)
DELETE /api/v1/menus/{menu_id}    -- 메뉴 항목 삭제 (super-admin 전용)
PATCH  /api/v1/menus/reorder      -- 메뉴 순서 일괄 변경 (super-admin 전용)
PUT    /api/v1/menus/{menu_id}/roles -- 메뉴 접근 권한 설정 (super-admin 전용)
GET    /api/v1/menus/{menu_id}/roles -- 메뉴 접근 권한 조회 (super-admin 전용)
```

### GET /api/v1/menus

인증 필수. super-admin 역할만 접근 가능. 전체 메뉴를 계층 구조로 반환한다.

**Response 200:**
```json
{
  "items": [
    {
      "id": "uuid",
      "parent_id": null,
      "name": "대시보드",
      "path": "/dashboard",
      "icon": "LayoutDashboard",
      "sort_order": 1,
      "is_active": true,
      "roles": ["super-admin", "admin"],
      "children": [
        {
          "id": "uuid",
          "parent_id": "parent-uuid",
          "name": "통계",
          "path": "/dashboard/stats",
          "icon": "BarChart",
          "sort_order": 1,
          "is_active": true,
          "roles": ["super-admin"],
          "children": []
        }
      ]
    }
  ]
}
```

### GET /api/v1/menus/me

인증 필수. 현재 사용자의 Keycloak 역할을 기준으로 접근 가능한 메뉴만 계층 구조로 반환한다. 비활성화된 메뉴는 제외한다.

**Response 200:**
```json
{
  "items": [
    {
      "id": "uuid",
      "name": "대시보드",
      "path": "/dashboard",
      "icon": "LayoutDashboard",
      "children": [...]
    }
  ]
}
```

### POST /api/v1/menus

인증 필수. super-admin 역할만 접근 가능. 새 메뉴 항목을 생성한다.

**Request Body:**
```json
{
  "name": "사용자 관리",
  "path": "/users",
  "icon": "Users",
  "parent_id": null,
  "sort_order": 3,
  "is_active": true,
  "roles": ["super-admin"]
}
```

**Response 201:**
```json
{
  "id": "uuid",
  "name": "사용자 관리",
  "path": "/users",
  "icon": "Users",
  "parent_id": null,
  "sort_order": 3,
  "is_active": true,
  "roles": ["super-admin"],
  "created_at": "2026-04-07T09:00:00Z"
}
```

### PATCH /api/v1/menus/{menu_id}

인증 필수. super-admin 역할만 접근 가능. 메뉴 항목의 정보를 부분 수정한다.

**Request Body (partial):**
```json
{
  "name": "사용자 관리 (수정)",
  "is_active": false
}
```

**Response 200:**
```json
{
  "id": "uuid",
  "name": "사용자 관리 (수정)",
  "path": "/users",
  "icon": "Users",
  "parent_id": null,
  "sort_order": 3,
  "is_active": false,
  "roles": ["super-admin"],
  "updated_at": "2026-04-07T10:00:00Z"
}
```

### DELETE /api/v1/menus/{menu_id}

인증 필수. super-admin 역할만 접근 가능. 메뉴 항목을 삭제한다. 자식 메뉴가 있으면 400 에러를 반환한다.

**Response 204:** (No Content)

**Response 400:**
```json
{
  "detail": "자식 메뉴가 있는 항목은 삭제할 수 없습니다."
}
```

### PATCH /api/v1/menus/reorder

인증 필수. super-admin 역할만 접근 가능. 같은 부모 아래의 메뉴 순서를 일괄 변경한다.

**Request Body:**
```json
{
  "parent_id": null,
  "items": [
    { "id": "uuid-1", "sort_order": 1 },
    { "id": "uuid-2", "sort_order": 2 },
    { "id": "uuid-3", "sort_order": 3 }
  ]
}
```

**Response 200:**
```json
{
  "updated": true
}
```

### PUT /api/v1/menus/{menu_id}/roles

인증 필수. super-admin 역할만 접근 가능. 메뉴 항목의 접근 가능 역할 목록을 설정한다.

**Request Body:**
```json
{
  "roles": ["super-admin", "admin"]
}
```

**Response 200:**
```json
{
  "menu_id": "uuid",
  "roles": ["super-admin", "admin"]
}
```

### GET /api/v1/menus/{menu_id}/roles

인증 필수. super-admin 역할만 접근 가능. 메뉴 항목에 설정된 접근 가능 역할 목록을 조회한다.

**Response 200:**
```json
{
  "menu_id": "uuid",
  "roles": ["super-admin", "admin"]
}
```

## DB 스키마

### menus 테이블

| 컬럼 | 타입 | 설명 |
|---|---|---|
| id | UUID (PK) | 메뉴 ID |
| parent_id | UUID (FK -> menus.id) NULL | 부모 메뉴 ID (NULL이면 최상위) |
| name | VARCHAR(100) NOT NULL | 메뉴 이름 |
| path | VARCHAR(255) NOT NULL | URL 경로 |
| icon | VARCHAR(100) NULL | 아이콘 이름 (lucide-react 아이콘명) |
| sort_order | INTEGER NOT NULL DEFAULT 0 | 정렬 순서 (같은 부모 내에서) |
| is_active | BOOLEAN NOT NULL DEFAULT true | 활성화 여부 |
| created_at | TIMESTAMP WITH TIME ZONE NOT NULL | 생성 시각 |
| updated_at | TIMESTAMP WITH TIME ZONE NOT NULL | 수정 시각 |

인덱스:
- `idx_menus_parent_id` ON menus(parent_id)
- `idx_menus_sort_order` ON menus(parent_id, sort_order)

### menu_roles 테이블

| 컬럼 | 타입 | 설명 |
|---|---|---|
| id | UUID (PK) | ID |
| menu_id | UUID (FK -> menus.id) NOT NULL | 메뉴 ID |
| role | VARCHAR(50) NOT NULL | 역할 (super-admin, admin) |
| created_at | TIMESTAMP WITH TIME ZONE NOT NULL | 생성 시각 |

제약조건:
- `uq_menu_roles_menu_role` UNIQUE(menu_id, role)

인덱스:
- `idx_menu_roles_menu_id` ON menu_roles(menu_id)
- `idx_menu_roles_role` ON menu_roles(role)

## 상태 관리

### 백엔드
- 메뉴 트리 데이터는 DB에서 조회 후 애플리케이션에서 트리 구조로 조립
- 캐싱 없음 (메뉴 변경 빈도가 낮아 매 요청 DB 조회 허용)

### 프론트엔드
- 메뉴 트리 관리 상태 -- React Query (TanStack Query)로 서버 상태 관리
  - `useMenuTree()` -- 전체 메뉴 트리 (관리 페이지용)
  - `useMyMenus()` -- 현재 사용자 메뉴 (사이드바용)
- 메뉴 생성/수정 폼 상태 -- React Hook Form + Zod 검증
- 사이드바 열림/닫힘 상태 -- 로컬 상태 또는 zustand

## 비기능 요구사항

- 성능: 메뉴 트리 조회는 단일 쿼리 + 애플리케이션 조립 (N+1 방지)
- 성능: 사이드바 메뉴는 레이아웃 수준에서 로드하여 페이지 전환 시 재요청 방지
- 보안: 메뉴 CRUD는 super-admin 역할만 접근 가능 (require_role 의존성)
- 보안: 메뉴 조회 API도 인증 필수 (메뉴 구조 노출 방지)
- 보안: 프론트엔드 메뉴 필터링은 보조 수단이며, 백엔드에서 역할 기반 접근 제어를 수행
- 무결성: 자식 메뉴가 있는 항목 삭제 시 400 에러 반환 (cascading delete 금지)
- 무결성: menu_roles의 role 값은 Keycloak에 정의된 역할과 일치해야 함
