# menu-management -- 태스크

## Layer 1: Domain

- [x] `backend/app/models/menu.py` -- Menu SQLAlchemy 모델 (id, parent_id, name, path, icon, sort_order, is_active, created_at, updated_at)
- [x] `backend/app/models/menu_role.py` -- MenuRole SQLAlchemy 모델 (id, menu_id, role, created_at)
- [x] `backend/app/schemas/menu.py` -- 메뉴 Pydantic 스키마 (MenuCreate, MenuUpdate, MenuResponse, MenuTreeResponse, MenuReorderRequest, MenuRolesRequest, MenuRolesResponse)
- [x] `backend/alembic/versions/xxxx_create_menu_tables.py` -- menus, menu_roles 테이블 마이그레이션

## Layer 2: Feature (Backend)

- [x] `backend/app/services/menu_service.py` -- 메뉴 CRUD, 트리 조립, 순서 변경, 권한 관리 비즈니스 로직
- [x] `backend/app/api/v1/endpoints/menu.py` -- /menus/* 엔드포인트 (전체 트리 조회, 사용자 메뉴 조회, 생성, 수정, 삭제, 순서 변경, 권한 설정/조회)
- [x] `backend/app/api/v1/router.py` -- (수정) 메뉴 라우터 등록

## Layer 3: Feature (Frontend)

- [x] `frontend/src/lib/menu-api.ts` -- 메뉴 API 호출 함수 (getMenuTree, getMyMenus, createMenu, updateMenu, deleteMenu, reorderMenus, getMenuRoles, setMenuRoles)
- [x] `frontend/src/hooks/use-menu-tree.ts` -- 전체 메뉴 트리 조회 React Query 훅
- [x] `frontend/src/hooks/use-my-menus.ts` -- 현재 사용자 메뉴 조회 React Query 훅

## Layer 4: UI

- [x] `frontend/src/components/menu/sidebar-nav.tsx` -- 사이드바 네비게이션 (역할 기반 메뉴 재귀 렌더링, 현재 경로 하이라이트, 접힘/펼침)
- [x] `frontend/src/components/menu/menu-tree-item.tsx` -- 메뉴 트리 개별 항목 (이름, 경로, 활성화 상태, 편집/삭제/순서 버튼)
- [x] `frontend/src/components/menu/menu-reorder-controls.tsx` -- 메뉴 순서 변경 위/아래 버튼
- [x] `frontend/src/components/menu/menu-role-editor.tsx` -- 메뉴 권한 설정 체크박스 (super-admin, admin)
- [x] `frontend/src/components/menu/menu-form-sheet.tsx` -- 메뉴 생성/수정 시트 (React Hook Form + Zod, shadcn/ui Sheet)
- [x] `frontend/src/components/menu/menu-tree.tsx` -- 메뉴 트리 리스트 (menu-tree-item 재귀 렌더링, 추가 버튼)
- [x] `frontend/src/app/(protected)/menu-management/page.tsx` -- 메뉴 관리 페이지 (super-admin 전용, menu-tree 통합)
- [x] `frontend/src/app/(protected)/layout.tsx` -- (수정) sidebar-nav 통합

## Layer 5: Test

- [x] `backend/tests/test_menu_service.py` -- 메뉴 서비스 단위 테스트 (CRUD, 트리 조립, 순서 변경, 권한 관리)
- [x] `backend/tests/test_menu_endpoints.py` -- /menus/* 엔드포인트 통합 테스트 (권한 검증, CRUD, 계층 구조)
- [x] `frontend/src/__tests__/sidebar-nav.test.tsx` -- 사이드바 네비게이션 렌더링 테스트
- [x] `frontend/src/__tests__/menu-tree.test.tsx` -- 메뉴 트리 관리 UI 테스트
