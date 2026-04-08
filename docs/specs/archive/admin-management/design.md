# admin-management -- 설계

## 디자인 출처

기획 기반 추론 (디자인 산출물 없음)

## 백엔드 컴포넌트 구조

```
app/
├── core/
│   ├── config.py                  -- (수정) Keycloak Admin API 설정 추가
│   └── keycloak_admin.py          -- Keycloak Admin API 클라이언트
├── models/
│   └── admin_audit_log.py         -- AdminAuditLog SQLAlchemy 모델
├── schemas/
│   ├── admin.py                   -- 관리자 CRUD Pydantic 스키마
│   └── admin_audit_log.py         -- 감사 로그 Pydantic 스키마
├── services/
│   └── admin_service.py           -- 관리자 CRUD 비즈니스 로직
├── api/
│   └── v1/
│       ├── router.py              -- (수정) admins, profile 라우터 등록
│       └── endpoints/
│           ├── admins.py          -- /admins/* 엔드포인트
│           └── profile.py         -- /profile/* 엔드포인트
└── main.py                        -- (변경 없음, router.py에서 처리)
```

### 기존 코드 재사용

- `app/models/admin_user.py` -- 기존 AdminUser 모델을 그대로 사용
- `app/schemas/pagination.py` -- 기존 PaginatedResponse 재사용
- `app/api/v1/deps.py` -- 기존 get_current_user, require_role 재사용
- `app/core/keycloak.py` -- 기존 토큰 검증 로직 (변경 없음)

### Keycloak Admin API 클라이언트 설계

`keycloak_admin.py`는 Keycloak Admin REST API를 호출하는 전용 클라이언트이다.

- Service Account (client credentials grant)로 Admin API 토큰을 획득한다
- 토큰은 메모리에 캐싱하고 만료 전에 자동 갱신한다
- 제공 함수:
  - `create_user(email, name, password, temporary)` -- 사용자 생성
  - `update_user(keycloak_sub, email, name)` -- 사용자 정보 수정
  - `delete_user(keycloak_sub)` -- 사용자 삭제
  - `assign_role(keycloak_sub, role_name)` -- 역할 부여
  - `remove_role(keycloak_sub, role_name)` -- 역할 제거
  - `set_temporary_password(keycloak_sub, password)` -- 임시 비밀번호 설정

## 프론트엔드 컴포넌트 구조

```
src/
├── app/
│   └── (protected)/
│       ├── admins/
│       │   └── page.tsx                    -- 관리자 목록 페이지
│       └── profile/
│           └── page.tsx                    -- 본인 프로필 페이지
├── lib/
│   └── admin-api.ts                        -- 관리자 관리 API 호출 함수
├── hooks/
│   ├── use-admins.ts                       -- 관리자 목록 상태 훅
│   └── use-profile.ts                      -- 본인 프로필 상태 훅
└── components/
    └── admin/
        ├── admin-table.tsx                 -- 관리자 목록 테이블
        ├── admin-search.tsx                -- 검색/필터 바
        ├── admin-create-dialog.tsx         -- 관리자 생성 다이얼로그
        ├── admin-edit-dialog.tsx           -- 관리자 수정 다이얼로그
        ├── admin-delete-dialog.tsx         -- 관리자 삭제 확인 다이얼로그
        ├── admin-role-select.tsx           -- 역할 변경 셀렉트
        ├── admin-reset-password-dialog.tsx -- 비밀번호 초기화 다이얼로그
        ├── admin-audit-log-table.tsx       -- 감사 로그 테이블
        └── profile-form.tsx                -- 프로필 수정 폼
```

## 디자인 토큰

디자인 산출물이 없으므로 shadcn/ui 기본 테마를 따른다. Tailwind CSS 기본 팔레트와 spacing scale을 사용한다.

- 색상: shadcn/ui 기본 테마 (CSS 변수 기반)
- 간격: Tailwind CSS 기본 spacing scale
- 타이포그래피: Tailwind CSS 기본 font-size scale
- 컴포넌트: shadcn/ui의 Table, Dialog, Button, Input, Select, Badge, Pagination 사용

## 레이아웃 구조

### 관리자 목록 페이지 (/admins)

```
+----------------------------------------------------------+
| [보호된 레이아웃 - 사이드바 + 헤더]                         |
|                                                          |
|  관리자 관리                         [+ 관리자 추가]       |
|                                                          |
|  +------------------------------------------------------+|
|  | 검색: [____________]  상태: [전체 v]  역할: [전체 v]  ||
|  +------------------------------------------------------+|
|                                                          |
|  +------------------------------------------------------+|
|  | 이름      | 이메일             | 역할   | 상태  | 액션||
|  |-----------|-------------------|--------|-------|-----||
|  | 홍길동    | hong@example.com  | admin  | 활성  | ... ||
|  | 김관리    | kim@example.com   | s-admin| 활성  | ... ||
|  +------------------------------------------------------+|
|                                                          |
|  [< 1 2 3 ... 10 >]                                     |
|                                                          |
+----------------------------------------------------------+
```

- super-admin만 "+ 관리자 추가" 버튼과 액션 메뉴(수정/삭제/역할변경/비번초기화) 표시
- admin은 이 페이지에 접근 불가 (라우트 가드)

### 관리자 생성 다이얼로그

```
+----------------------------------+
|  관리자 추가                  [X] |
|                                  |
|  이름:     [________________]    |
|  이메일:   [________________]    |
|  역할:     [admin        v]      |
|  임시 비밀번호: [____________]    |
|                                  |
|          [취소]  [생성]          |
+----------------------------------+
```

### 관리자 수정 다이얼로그

```
+----------------------------------+
|  관리자 수정                  [X] |
|                                  |
|  이름:     [홍길동___________]    |
|  이메일:   [hong@example.com]    |
|  상태:     [활성          v]     |
|                                  |
|          [취소]  [저장]          |
+----------------------------------+
```

### 본인 프로필 페이지 (/profile)

```
+----------------------------------------------------------+
| [보호된 레이아웃 - 사이드바 + 헤더]                         |
|                                                          |
|  내 프로필                                                |
|                                                          |
|  +------------------------------------------------------+|
|  |  이름:     [홍길동___________]                        ||
|  |  이메일:   [hong@example.com]                        ||
|  |  역할:     admin (변경 불가)                          ||
|  |  상태:     활성 (변경 불가)                           ||
|  |  마지막 로그인: 2026-04-07 09:00                     ||
|  |                                                      ||
|  |                              [저장]                  ||
|  +------------------------------------------------------+|
|                                                          |
+----------------------------------------------------------+
```

- 모든 관리자가 접근 가능
- 이름과 이메일만 수정 가능
- 역할, 상태는 읽기 전용

## 데이터 흐름

### 관리자 생성 플로우

1. 슈퍼관리자가 생성 다이얼로그에서 정보 입력 후 "생성" 클릭
2. 프론트엔드가 POST /api/v1/admins 호출
3. 백엔드가 Keycloak Admin API로 사용자 생성
4. Keycloak 성공 시 DB에 admin_users 레코드 삽입
5. 감사 로그 기록 (action: created)
6. 생성된 관리자 정보 반환
7. 프론트엔드가 목록 갱신

### 관리자 삭제 플로우

1. 슈퍼관리자가 삭제 확인 다이얼로그에서 "삭제" 클릭
2. 프론트엔드가 DELETE /api/v1/admins/{admin_id} 호출
3. 백엔드가 자기 자신 삭제 여부 확인
4. Keycloak Admin API로 사용자 삭제
5. DB에서 admin_users 레코드 삭제 (또는 soft delete 후 status=deleted)
6. 감사 로그 기록 (action: deleted)
7. 프론트엔드가 목록 갱신

### 역할 변경 플로우

1. 슈퍼관리자가 역할 셀렉트에서 새 역할 선택
2. 프론트엔드가 PUT /api/v1/admins/{admin_id}/role 호출
3. 백엔드가 자기 자신 역할 변경 여부 확인
4. Keycloak Admin API로 기존 역할 제거 + 새 역할 부여
5. DB role 컬럼 갱신
6. 감사 로그 기록 (action: role_changed, details에 before/after)
7. 프론트엔드가 목록 갱신

### 본인 프로필 수정 플로우

1. 관리자가 프로필 폼에서 정보 수정 후 "저장" 클릭
2. 프론트엔드가 PUT /api/v1/profile/me 호출
3. 백엔드가 Keycloak Admin API로 사용자 정보 수정
4. DB admin_users 레코드 갱신
5. 수정된 프로필 반환
6. 프론트엔드가 프로필 상태 갱신

### Keycloak-DB 정합성 관리

- Keycloak API 호출이 성공한 후에만 DB 트랜잭션을 커밋한다
- Keycloak API 실패 시 DB 변경 없이 에러를 반환한다
- DB 커밋 실패 시 Keycloak 롤백은 불가하므로, 보상 트랜잭션(compensation)으로 Keycloak 상태를 되돌린다

## 파일 구조 (생성 대상 전체)

### 백엔드
- `backend/app/core/config.py` -- (수정) KEYCLOAK_ADMIN_CLIENT_ID, KEYCLOAK_ADMIN_CLIENT_SECRET 추가
- `backend/app/core/keycloak_admin.py` -- Keycloak Admin API 클라이언트
- `backend/app/models/admin_audit_log.py` -- AdminAuditLog 모델
- `backend/app/schemas/admin.py` -- 관리자 CRUD 스키마
- `backend/app/schemas/admin_audit_log.py` -- 감사 로그 스키마
- `backend/app/services/admin_service.py` -- 관리자 관리 비즈니스 로직
- `backend/app/api/v1/endpoints/admins.py` -- /admins/* 엔드포인트
- `backend/app/api/v1/endpoints/profile.py` -- /profile/* 엔드포인트
- `backend/app/api/v1/router.py` -- (수정) admins, profile 라우터 등록
- `backend/alembic/versions/xxxx_create_admin_audit_logs.py` -- admin_audit_logs 테이블 마이그레이션

### 프론트엔드
- `frontend/src/lib/admin-api.ts` -- 관리자 관리 API 클라이언트
- `frontend/src/hooks/use-admins.ts` -- 관리자 목록 상태 훅
- `frontend/src/hooks/use-profile.ts` -- 본인 프로필 상태 훅
- `frontend/src/components/admin/admin-table.tsx` -- 관리자 목록 테이블
- `frontend/src/components/admin/admin-search.tsx` -- 검색/필터 바
- `frontend/src/components/admin/admin-create-dialog.tsx` -- 관리자 생성 다이얼로그
- `frontend/src/components/admin/admin-edit-dialog.tsx` -- 관리자 수정 다이얼로그
- `frontend/src/components/admin/admin-delete-dialog.tsx` -- 관리자 삭제 확인 다이얼로그
- `frontend/src/components/admin/admin-role-select.tsx` -- 역할 변경 셀렉트
- `frontend/src/components/admin/admin-reset-password-dialog.tsx` -- 비밀번호 초기화 다이얼로그
- `frontend/src/components/admin/admin-audit-log-table.tsx` -- 감사 로그 테이블
- `frontend/src/components/admin/profile-form.tsx` -- 프로필 수정 폼
- `frontend/src/app/(protected)/admins/page.tsx` -- 관리자 목록 페이지
- `frontend/src/app/(protected)/profile/page.tsx` -- 본인 프로필 페이지
