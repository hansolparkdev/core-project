"use client";

interface SettingFieldProps {
  label: string;
  description: string | null;
  fieldKey: string;
  value: string;
  onChange: (key: string, value: string) => void;
  type?: "text" | "select";
  options?: { label: string; value: string }[];
}

export function SettingField({
  label,
  description,
  fieldKey,
  value,
  onChange,
  type = "text",
  options = [],
}: SettingFieldProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <label className="block text-sm font-medium text-gray-700" htmlFor={fieldKey}>
        {label}
      </label>
      {description && (
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      )}
      {type === "select" ? (
        <select
          id={fieldKey}
          value={value}
          onChange={(e) => onChange(fieldKey, e.target.value)}
          className="mt-2 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={fieldKey}
          type="text"
          value={value}
          onChange={(e) => onChange(fieldKey, e.target.value)}
          className="mt-2 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      )}
    </div>
  );
}
