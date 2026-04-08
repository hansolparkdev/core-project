# menu-management -- 설계

## 디자인 출처

기획 기반 추론 (디자인 산출물 없음)

## 백엔드 컴포넌트 구조

```
app/
├── models/
│   ├── menu.py                -- Menu SQLAlchemy 모델
│   └── menu_role.py           -- MenuRole SQLAlchemy 모델
├── schemas/
│   └── menu.py                -- 메뉴 관련 Pydantic 스키마
├── services/
│   └── menu_service.py        -- 메뉴 CRUD, 트리 조립, 권한 관리 비즈니스 로직
├── api/
│   └── v1/
│       ├── endpoints/
│       │   └── menu.py        -- /menus/* 엔드포인트
│       └── router.py          -- (수정) 메뉴 라우터 등록
└── main.py                    -- (기존) 변경 없음
```

## 프론트엔드 컴포넌트 구조

```
src/
├── app/
│   └── (protected)/
│       ├── layout.tsx              -- (수정) 사이드바 통합
│       └── menu-management/
│           └── page.tsx            -- 메뉴 관리 페이지
├── lib/
│   └── menu-api.ts                -- FastAPI 메뉴 API 호출 함수
├── hooks/
│   ├── use-menu-tree.ts           -- 전체 메뉴 트리 조회 훅 (React Query)
│   └── use-my-menus.ts            -- 현재 사용자 메뉴 조회 훅 (React Query)
└── components/
    └── menu/
        ├── sidebar-nav.tsx         -- 사이드바 네비게이션 (역할 기반 메뉴 렌더링)
        ├── menu-tree.tsx           -- 메뉴 트리 리스트 (관리 페이지용)
        ├── menu-tree-item.tsx      -- 메뉴 트리 개별 항목 (재귀 렌더링)
        ├── menu-form-sheet.tsx     -- 메뉴 생성/수정 시트 (shadcn/ui Sheet)
        ├── menu-role-editor.tsx    -- 메뉴 권한 설정 (역할 체크박스)
        └── menu-reorder-controls.tsx -- 메뉴 순서 변경 버튼 (위/아래)
```

## 디자인 토큰

디자인 산출물이 없으므로 shadcn/ui 기본 테마와 Tailwind CSS 기본값을 사용한다.

- 색상: shadcn/ui 기본 테마 (CSS 변수 기반)
- 간격: Tailwind CSS 기본 spacing scale
- 타이포그래피: Tailwind CSS 기본 font-size scale
- 아이콘: lucide-react (shadcn/ui 기본 아이콘 라이브러리)
- 컴포넌트: shadcn/ui -- Button, Sheet, Input, Label, Checkbox, Badge, Separator, ScrollArea

## 레이아웃 구조

### 사이드바 (모든 보호된 페이지)

```
+--------+----------------------------------+
| 사이드바  |          메인 콘텐츠               |
|        |                                  |
| [로고]  |                                  |
| ------  |                                  |
| 대시보드 |                                  |
|   통계   |                                  |
|   보고서 |                                  |
| 사용자   |                                  |
| 메뉴관리 |   (각 페이지 콘텐츠)               |
| 설정     |                                  |
|        |                                  |
| ------  |                                  |
| [로그아웃]|                                  |
+--------+----------------------------------+
```

- 사이드바 너비: w-64 (256px)
- 계층형 메뉴는 들여쓰기(pl-4)로 자식 표시
- 현재 경로와 일치하는 메뉴 항목 하이라이트
- 접힘/펼침 토글 지원 (자식 메뉴가 있는 경우)

### 메뉴 관리 페이지 (/menu-management)

```
+------------------------------------------+
| 메뉴 관리                    [메뉴 추가]   |
+------------------------------------------+
|                                          |
| > 대시보드          [편집] [삭제] [위/아래] |
|   > 통계            [편집] [삭제] [위/아래] |
|   > 보고서          [편집] [삭제] [위/아래] |
| > 사용자 관리       [편집] [삭제] [위/아래] |
| > 설정              [편집] [삭제] [위/아래] |
|                                          |
+------------------------------------------+
```

- 트리 구조를 들여쓰기 기반 리스트로 표시
- 각 항목에 편집/삭제/순서변경 버튼
- 비활성화된 메뉴는 흐릿하게 표시 (opacity-50)
- 메뉴 추가/편집 시 화면 오른쪽에서 Sheet 슬라이드

### 메뉴 생성/수정 시트

```
+---------------------------+
| 메뉴 추가            [X]  |
+---------------------------+
| 메뉴 이름                 |
| [________________]        |
|                           |
| 경로 (URL)                |
| [________________]        |
|                           |
| 아이콘                    |
| [________________]        |
|                           |
| 부모 메뉴                 |
| [선택하세요      v]       |
|                           |
| 정렬 순서                 |
| [0_________________]      |
|                           |
| 활성화  [토글]            |
|                           |
| 접근 권한                 |
| [x] super-admin           |
| [ ] admin                 |
|                           |
| [취소]  [저장]            |
+---------------------------+
```

- shadcn/ui Sheet 컴포넌트 (side="right")
- 부모 메뉴 선택: Select 컴포넌트 (없음 / 기존 메뉴 목록)
- 활성화 토글: Switch 컴포넌트
- 접근 권한: Checkbox 컴포넌트

## 데이터 흐름

### 사이드바 메뉴 로드 플로우

1. `(protected)/layout.tsx`에서 사이드바 렌더링
2. `sidebar-nav.tsx`가 `useMyMenus()` 훅 호출
3. `GET /api/v1/menus/me` 요청 (auth 토큰 포함)
4. 백엔드에서 현재 사용자 역할 기준으로 메뉴 필터링
5. 트리 구조 JSON 반환
6. `sidebar-nav.tsx`가 재귀적으로 메뉴 렌더링

### 메뉴 CRUD 플로우

1. 슈퍼관리자가 `/menu-management` 접속
2. `menu-tree.tsx`가 `useMenuTree()` 훅으로 전체 메뉴 로드
3. 메뉴 추가/편집 버튼 클릭 -> `menu-form-sheet.tsx` 열림
4. 폼 제출 -> `POST /api/v1/menus` 또는 `PATCH /api/v1/menus/{id}` 호출
5. 성공 시 React Query 캐시 무효화 -> 트리 자동 갱신

### 메뉴 순서 변경 플로우

1. 위/아래 버튼 클릭
2. 같은 부모 내에서 인접 항목과 sort_order 교환
3. `PATCH /api/v1/menus/reorder` 호출 (해당 부모의 전체 순서 전송)
4. 성공 시 React Query 캐시 무효화

### 메뉴 트리 조립 (백엔드)

1. `menus` 테이블 전체 조회 (LEFT JOIN menu_roles)
2. flat 리스트를 parent_id 기준으로 그룹핑
3. 재귀적으로 트리 구조 조립
4. sort_order 기준 정렬
5. 역할 필터가 필요한 경우(`/menus/me`) 접근 불가 메뉴 제거

## 파일 구조 (생성 대상 전체)

### 백엔드
- `backend/app/models/menu.py` -- Menu SQLAlchemy 모델
- `backend/app/models/menu_role.py` -- MenuRole SQLAlchemy 모델
- `backend/app/schemas/menu.py` -- 메뉴 Pydantic 스키마 (MenuCreate, MenuUpdate, MenuResponse, MenuTreeResponse, MenuReorderRequest, MenuRolesRequest, MenuRolesResponse)
- `backend/app/services/menu_service.py` -- 메뉴 비즈니스 로직 (CRUD, 트리 조립, 순서 변경, 권한 관리)
- `backend/app/api/v1/endpoints/menu.py` -- /menus/* 엔드포인트
- `backend/app/api/v1/router.py` -- (수정) 메뉴 라우터 등록
- `backend/alembic/versions/xxxx_create_menu_tables.py` -- menus, menu_roles 테이블 마이그레이션

### 프론트엔드
- `frontend/src/lib/menu-api.ts` -- 메뉴 API 호출 함수
- `frontend/src/hooks/use-menu-tree.ts` -- 전체 메뉴 트리 조회 훅
- `frontend/src/hooks/use-my-menus.ts` -- 현재 사용자 메뉴 조회 훅
- `frontend/src/components/menu/sidebar-nav.tsx` -- 사이드바 네비게이션
- `frontend/src/components/menu/menu-tree.tsx` -- 메뉴 트리 리스트
- `frontend/src/components/menu/menu-tree-item.tsx` -- 메뉴 트리 개별 항목
- `frontend/src/components/menu/menu-form-sheet.tsx` -- 메뉴 생성/수정 시트
- `frontend/src/components/menu/menu-role-editor.tsx` -- 메뉴 권한 설정
- `frontend/src/components/menu/menu-reorder-controls.tsx` -- 순서 변경 버튼
- `frontend/src/app/(protected)/menu-management/page.tsx` -- 메뉴 관리 페이지
- `frontend/src/app/(protected)/layout.tsx` -- (수정) 사이드바 통합
