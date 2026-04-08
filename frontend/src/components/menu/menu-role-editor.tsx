"use client";

const AVAILABLE_ROLES = ["super-admin", "admin"] as const;
type Role = (typeof AVAILABLE_ROLES)[number];

interface MenuRoleEditorProps {
  selectedRoles: string[];
  onChange: (roles: string[]) => void;
}

export function MenuRoleEditor({ selectedRoles, onChange }: MenuRoleEditorProps) {
  function handleToggle(role: Role) {
    if (selectedRoles.includes(role)) {
      onChange(selectedRoles.filter((r) => r !== role));
    } else {
      onChange([...selectedRoles, role]);
    }
  }

  return (
    <fieldset>
      <legend className="text-sm font-medium text-foreground mb-1">접근 권한</legend>
      <div className="space-y-2">
        {AVAILABLE_ROLES.map((role) => (
          <label key={role} className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={selectedRoles.includes(role)}
              onChange={() => handleToggle(role)}
              className="h-4 w-4 rounded border border-input"
            />
            <span className="text-sm">{role}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
