"use client";

import { ProfileForm } from "@/components/admin/profile-form";
import { useProfile } from "@/hooks/use-profile";

export default function ProfilePage() {
  const { profile, isLoading, isSaving, error, save } = useProfile();

  if (isLoading) {
    return <p className="py-8 text-center text-gray-400">로딩 중...</p>;
  }

  if (!profile) {
    return <p className="py-8 text-center text-gray-500">프로필을 불러올 수 없습니다.</p>;
  }

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">내 프로필</h1>
      <div className="max-w-lg">
        <ProfileForm profile={profile} isSaving={isSaving} error={error} onSave={save} />
      </div>
    </div>
  );
}
