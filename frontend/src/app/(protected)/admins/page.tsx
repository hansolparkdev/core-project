"use client";

import { useState } from "react";

import { AdminAuditLogTable } from "@/components/admin/admin-audit-log-table";
import { AdminCreateDialog } from "@/components/admin/admin-create-dialog";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";
import { AdminEditDialog } from "@/components/admin/admin-edit-dialog";
import { AdminResetPasswordDialog } from "@/components/admin/admin-reset-password-dialog";
import { AdminRoleSelect } from "@/components/admin/admin-role-select";
import { AdminSearch } from "@/components/admin/admin-search";
import { AdminTable } from "@/components/admin/admin-table";
import { useAdmins, useAdminAuditLogs } from "@/hooks/use-admins";
import { useAuth } from "@/hooks/use-auth";
import { type AdminUser } from "@/lib/admin-api";

export default function AdminsPage() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "super-admin";
  const admins = useAdmins();

  const [selected, setSelected] = useState<AdminUser | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showRole, setShowRole] = useState(false);
  const [showResetPw, setShowResetPw] = useState(false);
  const [auditPage, setAuditPage] = useState(1);

  const auditQuery = useAdminAuditLogs({ page: auditPage });

  if (!isSuperAdmin) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-gray-500">접근 권한이 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">관리자 관리</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + 관리자 추가
        </button>
      </div>

      <AdminSearch
        search={admins.params.search ?? ""}
        status={admins.params.status ?? ""}
        role={admins.params.role ?? ""}
        onSearchChange={admins.setSearch}
        onStatusChange={admins.setStatus}
        onRoleChange={admins.setRole}
      />

      {admins.isLoading ? (
        <p className="py-8 text-center text-gray-400">로딩 중...</p>
      ) : (
        <AdminTable
          items={admins.data?.items ?? []}
          total={admins.data?.total ?? 0}
          page={admins.params.page ?? 1}
          size={admins.params.size ?? 20}
          isSuperAdmin={isSuperAdmin}
          onEdit={(admin) => { setSelected(admin); setShowEdit(true); }}
          onDelete={(admin) => { setSelected(admin); setShowDelete(true); }}
          onRoleChange={(admin) => { setSelected(admin); setShowRole(true); }}
          onResetPassword={(admin) => { setSelected(admin); setShowResetPw(true); }}
          onPageChange={admins.setPage}
        />
      )}

      <div>
        <h2 className="mb-3 text-lg font-semibold">감사 로그</h2>
        <AdminAuditLogTable
          data={auditQuery.data ?? null}
          isLoading={auditQuery.isLoading}
          onPageChange={setAuditPage}
        />
      </div>

      <AdminCreateDialog open={showCreate} onClose={() => setShowCreate(false)} />
      <AdminEditDialog open={showEdit} admin={selected} onClose={() => setShowEdit(false)} />
      <AdminDeleteDialog open={showDelete} admin={selected} onClose={() => setShowDelete(false)} />
      <AdminRoleSelect open={showRole} admin={selected} onClose={() => setShowRole(false)} />
      <AdminResetPasswordDialog open={showResetPw} admin={selected} onClose={() => setShowResetPw(false)} />
    </div>
  );
}
