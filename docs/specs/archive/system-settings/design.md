# system-settings -- 설계

## 디자인 출처

기획 기반 추론 (디자인 산출물 없음)

## 백엔드 컴포넌트 구조

```
app/
├── models/
│   ├── system_setting.py      -- SystemSetting SQLAlchemy 모델
│   └── audit_log.py           -- AuditLog SQLAlchemy 모델
├── schemas/
│   └── system_settings.py     -- 시스템 설정 + 감사 로그 Pydantic 스키마
├── services/
│   ├── system_settings_service.py  -- 설정 CRUD 비즈니스 로직
│   └── audit_log_service.py        -- 감사 로그 기록/조회 비즈니스 로직
├── api/
│   └── v1/
│       ├── endpoints/
│       │   ├── system_settings.py  -- /system-settings/* 엔드포인트
│       │   └── audit_logs.py       -- /audit-logs/* 엔드포인트
│       └── router.py              -- (수정) 새 라우터 등록
└── main.py                        -- (수정 불필요, router.py에서 처리)
```

## 프론트엔드 컴포넌트 구조

```
src/
├── lib/
│   ├── system-settings-api.ts     -- 시스템 설정 API 호출 함수
│   └── audit-logs-api.ts          -- 감사 로그 API 호출 함수
├── app/
│   └── (protected)/
│       └── settings/
│           ├── page.tsx           -- 시스템 설정 페이지
│           └── audit-logs/
│               └── page.tsx       -- 감사 로그 페이지
└── components/
    └── system-settings/
        ├── settings-form.tsx      -- 설정 편집 폼 (키-값 카드 목록)
        ├── setting-field.tsx      -- 개별 설정 필드 (인라인 수정)
        ├── audit-log-table.tsx    -- 감사 로그 데이터 테이블
        ├── audit-log-filters.tsx  -- 검색/필터 바 (카테고리, 날짜)
        └── audit-log-columns.tsx  -- 테이블 컬럼 정의
```

## 디자인 토큰

디자인 산출물이 없으므로 shadcn/ui 기본 테마와 Tailwind CSS 기본값을 사용한다.

- 색상: shadcn/ui 기본 테마 (background, foreground, muted, accent 등)
- 간격: Tailwind CSS 기본 spacing scale
- 타이포그래피: Tailwind CSS 기본 font-size scale
- 컴포넌트: shadcn/ui Card, Input, Button, Table, Select, DatePicker, Badge

## 레이아웃 구조

### 시스템 설정 페이지 (/settings)

```
+------------------------------------------+
|  [사이드바]  |  시스템 설정                  |
|             |                             |
|             |  +------------------------+ |
|             |  | 서비스 이름              | |
|             |  | [Input: Core Admin   ] | |
|             |  +------------------------+ |
|             |                             |
|             |  +------------------------+ |
|             |  | 로고 URL               | |
|             |  | [Input: https://...  ] | |
|             |  +------------------------+ |
|             |                             |
|             |  +------------------------+ |
|             |  | 기본 언어               | |
|             |  | [Select: ko / en     ] | |
|             |  +------------------------+ |
|             |                             |
|             |  +------------------------+ |
|             |  | 타임존                  | |
|             |  | [Select: Asia/Seoul  ] | |
|             |  +------------------------+ |
|             |                             |
|             |  [ 저장 버튼 ]              |
|             |                             |
+------------------------------------------+
```

- 각 설정은 Card 내부에 label + input/select로 구성
- 변경된 항목이 없으면 저장 버튼 비활성화
- 저장 성공 시 toast 알림

### 감사 로그 페이지 (/settings/audit-logs)

```
+------------------------------------------+
|  [사이드바]  |  감사 로그                   |
|             |                             |
|             |  [검색] [카테고리v] [날짜범위] |
|             |                             |
|             |  +------------------------+ |
|             |  | 시각 | 카테고리 | 관리자  | |
|             |  |      | 액션    | 설명    | |
|             |  |------|---------|--------| |
|             |  | ...  | ...     | ...    | |
|             |  | ...  | ...     | ...    | |
|             |  +------------------------+ |
|             |                             |
|             |  [< 1 2 3 ... 10 >]        |
|             |                             |
+------------------------------------------+
```

- 상단: 검색 입력, 카테고리 셀렉트, 날짜 범위 선택
- 중앙: shadcn/ui DataTable (정렬 가능한 컬럼)
- 하단: 페이지네이션 컨트롤
- 카테고리 Badge 컬러: login(blue), account(green), role(orange), settings(purple)

## 데이터 흐름

### 시스템 설정 조회/수정 플로우

1. 사용자가 `/settings` 방문
2. 페이지 마운트 시 `GET /api/v1/system-settings` 호출
3. 응답 데이터로 폼 초기값 설정
4. 사용자가 값 수정 -> 로컬 state 업데이트
5. "저장" 클릭 -> 변경된 항목만 `PATCH /api/v1/system-settings` 호출
6. 백엔드에서 설정 업데이트 + 감사 로그 자동 기록
7. 성공 응답 -> 폼 상태 갱신 + toast 알림

### 감사 로그 조회 플로우

1. 사용자가 `/settings/audit-logs` 방문
2. 페이지 마운트 시 `GET /api/v1/audit-logs` 호출 (기본 page=1, size=20)
3. 응답 데이터로 테이블 렌더링
4. 검색/필터 변경 -> URL query params 업데이트 -> API 재호출
5. 페이지 이동 -> URL query params 업데이트 -> API 재호출

## 파일 구조 (생성 대상 전체)

### 백엔드
- `backend/app/models/system_setting.py` -- SystemSetting 모델
- `backend/app/models/audit_log.py` -- AuditLog 모델
- `backend/app/schemas/system_settings.py` -- 시스템 설정/감사 로그 스키마
- `backend/app/services/system_settings_service.py` -- 설정 CRUD 로직
- `backend/app/services/audit_log_service.py` -- 감사 로그 기록/조회 로직
- `backend/app/api/v1/endpoints/system_settings.py` -- /system-settings 엔드포인트
- `backend/app/api/v1/endpoints/audit_logs.py` -- /audit-logs 엔드포인트
- `backend/app/api/v1/router.py` -- (수정) 새 라우터 등록
- `backend/alembic/versions/xxxx_create_system_settings_tables.py` -- system_settings, audit_logs 테이블 마이그레이션

### 프론트엔드
- `frontend/src/lib/system-settings-api.ts` -- 설정 API 호출 함수
- `frontend/src/lib/audit-logs-api.ts` -- 감사 로그 API 호출 함수
- `frontend/src/components/system-settings/settings-form.tsx` -- 설정 편집 폼
- `frontend/src/components/system-settings/setting-field.tsx` -- 개별 설정 필드
- `frontend/src/components/system-settings/audit-log-table.tsx` -- 감사 로그 테이블
- `frontend/src/components/system-settings/audit-log-filters.tsx` -- 검색/필터 바
- `frontend/src/components/system-settings/audit-log-columns.tsx` -- 테이블 컬럼 정의
- `frontend/src/app/(protected)/settings/page.tsx` -- 시스템 설정 페이지
- `frontend/src/app/(protected)/settings/audit-logs/page.tsx` -- 감사 로그 페이지

### Alembic 마이그레이션
- `backend/alembic/versions/xxxx_create_system_settings_tables.py` -- system_settings, audit_logs 테이블 생성
