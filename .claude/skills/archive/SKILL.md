---
name: archive
description: 완료된 슬라이스를 docs/specs/active/에서 docs/specs/archive/로 이동하는 스킬
---

현재 완료된 슬라이스를 archive로 이동하세요.

## 실행 방법

1. `docs/specs/active/` 아래 슬라이스 목록을 확인하세요.

2. 활성 슬라이스가 없으면 "이동할 슬라이스가 없습니다."라고 알려주세요.

3. 슬라이스가 여러 개면 어떤 슬라이스를 이동할지 사용자에게 확인하세요.
   슬라이스가 1개면 바로 진행하세요.

4. 이동 전에 `tasks.md`를 읽어 미완료 태스크(`- [ ]`)가 있는지 확인하세요.
   - 미완료 태스크가 있으면 "아직 완료되지 않은 태스크가 있습니다." 라고 알리고 사용자에게 계속 진행할지 확인하세요.

5. 아래 명령어로 이동하세요:
   ```bash
   mkdir -p docs/specs/archive/{슬라이스명}
   mv docs/specs/active/{슬라이스명} docs/specs/archive/
   ```

6. 완료 보고:
   ```
   아카이브 완료: {슬라이스명}

   docs/specs/active/{슬라이스명}/ → docs/specs/archive/{슬라이스명}/

   남은 활성 슬라이스: {목록 또는 "없음"}
   → 다음 슬라이스가 있으면 /build 로 진행하세요.
   → 모든 슬라이스 완료 시 /deploy 로 배포하세요.
   ```
