# admin-management -- 태스크

## Layer 1: Foundation

- [x] `backend/app/core/config.py` -- (수정) Keycloak Admin API 설정 추가 (KEYCLOAK_ADMIN_CLIENT_ID, KEYCLOAK_ADMIN_CLIENT_SECRET)
- [x] `backend/app/core/keycloak_admin.py` -- Keycloak Admin API 클라이언트 (Service Account 토큰 획득/캐싱, 사용자 CRUD, 역할 관리, 비밀번호 초기화)

## Layer 2: Domain

- [x] `backend/app/models/admin_audit_log.py` -- AdminAuditLog SQLAlchemy 모델 (actor_id, target_admin_id, action, details, created_at)
- [x] `backend/app/schemas/admin.py` -- 관리자 CRUD Pydantic 스키마 (AdminListResponse, AdminCreateRequest, AdminUpdateRequest, AdminDetailResponse, RoleChangeRequest, PasswordResetRequest)
- [x] `backend/app/schemas/admin_audit_log.py` -- 감사 로그 Pydantic 스키마 (AuditLogResponse, AuditLogFilter)
- [x] `backend/alembic/versions/xxxx_create_admin_audit_logs.py` -- admin_audit_logs 테이블 마이그레이션

## Layer 3: Feature (Backend)

- [x] `backend/app/services/admin_service.py` -- 관리자 관리 비즈니스 로직 (목록 조회, 생성, 수정, 삭제, 역할 변경, 비밀번호 초기화, 프로필 조회/수정, 감사 로그 기록/조회)
- [x] `backend/app/api/v1/endpoints/admins.py` -- /admins/* 엔드포인트 (목록, 생성, 상세, 수정, 삭제, 역할변경, 비번초기화, 감사로그)
- [x] `backend/app/api/v1/endpoints/profile.py` -- /profile/* 엔드포인트 (본인 프로필 조회, 수정)
- [x] `backend/app/api/v1/router.py` -- (수정) admins, profile 라우터 등록

## Layer 4: Feature (Frontend)

- [x] `frontend/src/lib/admin-api.ts` -- 관리자 관리 API 호출 함수 (목록, 생성, 상세, 수정, 삭제, 역할변경, 비번초기화, 프로필, 감사로그)
- [x] `frontend/src/hooks/use-admins.ts` -- 관리자 목록 상태 훅 (검색, 페이지네이션, 필터, 목록 갱신)
- [x] `frontend/src/hooks/use-profile.ts` -- 본인 프로필 상태 훅 (조회, 수정, 로딩 상태)

## Layer 5: UI

- [x] `frontend/src/components/admin/admin-search.tsx` -- 검색/필터 바 (검색어 입력, 상태 필터, 역할 필터)
- [x] `frontend/src/components/admin/admin-table.tsx` -- 관리자 목록 테이블 (shadcn/ui Table, 페이지네이션, 액션 드롭다운)
- [x] `frontend/src/components/admin/admin-create-dialog.tsx` -- 관리자 생성 다이얼로그 (shadcn/ui Dialog, 폼 검증)
- [x] `frontend/src/components/admin/admin-edit-dialog.tsx` -- 관리자 수정 다이얼로그 (shadcn/ui Dialog, 폼 검증)
- [x] `frontend/src/components/admin/admin-delete-dialog.tsx` -- 관리자 삭제 확인 다이얼로그 (shadcn/ui AlertDialog)
- [x] `frontend/src/components/admin/admin-role-select.tsx` -- 역할 변경 셀렉트 (shadcn/ui Select)
- [x] `frontend/src/components/admin/admin-reset-password-dialog.tsx` -- 비밀번호 초기화 다이얼로그 (shadcn/ui Dialog)
- [x] `frontend/src/components/admin/admin-audit-log-table.tsx` -- 감사 로그 테이블 (shadcn/ui Table, 페이지네이션)
- [x] `frontend/src/components/admin/profile-form.tsx` -- 프로필 수정 폼 (shadcn/ui Form, 검증)
- [x] `frontend/src/app/(protected)/admins/page.tsx` -- 관리자 목록 페이지 (컴포넌트 조합, super-admin 라우트 가드)
- [x] `frontend/src/app/(protected)/profile/page.tsx` -- 본인 프로필 페이지 (컴포넌트 조합)

## Layer 6: Test

- [x] `backend/tests/test_keycloak_admin.py` -- Keycloak Admin API 클라이언트 단위 테스트 (모킹 기반)
- [x] `backend/tests/test_admin_service.py` -- 관리자 관리 서비스 단위 테스트 (생성, 수정, 삭제, 역할변경, 감사로그)
- [x] `backend/tests/test_admin_endpoints.py` -- /admins/*, /profile/* 엔드포인트 통합 테스트
- [x] `frontend/src/__tests__/admin-table.test.tsx` -- 관리자 목록 테이블 단위 테스트
- [x] `frontend/src/__tests__/profile-form.test.tsx` -- 프로필 수정 폼 단위 테스트
