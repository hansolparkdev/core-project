# system-settings -- 태스크

## Layer 1: Domain

- [x] `backend/app/models/system_setting.py` -- SystemSetting SQLAlchemy 모델 (key PK, value, description, updated_at, updated_by)
- [x] `backend/app/models/audit_log.py` -- AuditLog SQLAlchemy 모델 (id, category, action, actor_id, actor_email, target_type, target_id, description, metadata, created_at)
- [x] `backend/app/schemas/system_settings.py` -- Pydantic 스키마 (SystemSettingResponse, SystemSettingUpdate, SystemSettingBatchUpdate, AuditLogResponse, AuditLogQuery)
- [x] `backend/alembic/versions/xxxx_create_system_settings_tables.py` -- system_settings, audit_logs 테이블 + 인덱스 + 초기 seed 데이터 마이그레이션

## Layer 2: Feature (Backend)

- [x] `backend/app/services/audit_log_service.py` -- 감사 로그 기록(record_audit_log) + 조회(get_audit_logs) 비즈니스 로직
- [x] `backend/app/services/system_settings_service.py` -- 설정 전체 조회, 단건 수정, 일괄 수정 + 변경 시 감사 로그 자동 기록
- [x] `backend/app/api/v1/endpoints/system_settings.py` -- GET/PUT/PATCH /system-settings 엔드포인트 (super-admin 전용)
- [x] `backend/app/api/v1/endpoints/audit_logs.py` -- GET /audit-logs 엔드포인트 (super-admin 전용, 검색/필터/페이지네이션)
- [x] `backend/app/api/v1/router.py` -- (수정) system_settings, audit_logs 라우터 등록

## Layer 3: Feature (Frontend)

- [x] `frontend/src/lib/system-settings-api.ts` -- 시스템 설정 API 호출 함수 (getSettings, updateSetting, batchUpdateSettings)
- [x] `frontend/src/lib/audit-logs-api.ts` -- 감사 로그 API 호출 함수 (getAuditLogs)

## Layer 4: UI

- [x] `frontend/src/components/system-settings/setting-field.tsx` -- 개별 설정 필드 컴포넌트 (label + input/select, shadcn/ui Input/Select)
- [x] `frontend/src/components/system-settings/settings-form.tsx` -- 설정 편집 폼 (setting-field 조합, 변경 감지, 저장 버튼)
- [x] `frontend/src/components/system-settings/audit-log-columns.tsx` -- 감사 로그 테이블 컬럼 정의 (시각, 카테고리 Badge, 관리자, 액션, 설명)
- [x] `frontend/src/components/system-settings/audit-log-filters.tsx` -- 검색/필터 바 (텍스트 검색, 카테고리 Select, 날짜 범위 DatePicker)
- [x] `frontend/src/components/system-settings/audit-log-table.tsx` -- 감사 로그 DataTable (columns + filters + 페이지네이션 통합)
- [x] `frontend/src/app/(protected)/settings/page.tsx` -- 시스템 설정 페이지 (settings-form 사용, API 연동)
- [x] `frontend/src/app/(protected)/settings/audit-logs/page.tsx` -- 감사 로그 페이지 (audit-log-table 사용, URL query params 동기화)

## Layer 5: Test

- [x] `backend/tests/test_system_settings_service.py` -- 설정 조회/수정/일괄 수정 서비스 단위 테스트
- [x] `backend/tests/test_audit_log_service.py` -- 감사 로그 기록/조회 서비스 단위 테스트
- [x] `backend/tests/test_system_settings_endpoints.py` -- /system-settings 엔드포인트 통합 테스트 (권한 검증 포함)
- [x] `backend/tests/test_audit_logs_endpoints.py` -- /audit-logs 엔드포인트 통합 테스트 (검색/필터/페이지네이션)
- [x] `frontend/src/__tests__/settings-form.test.tsx` -- 설정 폼 컴포넌트 단위 테스트 (변경 감지, 저장)
- [x] `frontend/src/__tests__/audit-log-table.test.tsx` -- 감사 로그 테이블 컴포넌트 단위 테스트 (필터, 페이지네이션)
