"use client";
import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AdminGuard from "@/components/admin/AdminGuard";
import AdminLayout from "@/components/admin/AdminLayout";
import { format } from "date-fns";
import { Search, ShieldCheck, Shield } from "lucide-react";
import toast from "react-hot-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Pagination from "@/components/admin/Pagination";

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

export default function AdminUsers() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const { data: session } = useSession();
  const currentUserId = (session?.user as any)?.id;

  const {
    data: users,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => fetch("/api/admin/users").then((r) => r.json()),
  });

  const toggleAdmin = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) =>
      fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      }).then((r) => {
        if (!r.ok) throw new Error("Failed");
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("Role updated");
    },
    onError: () => toast.error("Failed to update role"),
  });

  const filtered = useMemo(() => {
    return (users ?? []).filter((u: any) => {
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.phone?.includes(q)
      );
    });
  }, [users, search]);

  const newUsersCount = useMemo(() => {
    return (users ?? []).filter((u: any) => {
      const created = new Date(u.createdAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return created > weekAgo;
    }).length;
  }, [users]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filtered.length / pageSize)),
    [filtered.length, pageSize],
  );

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handlePageSizeChange = (value: number) => {
    setPageSize(value);
    setPage(1);
  };

  const rangeStart = filtered.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, filtered.length);

  return (
    <AdminGuard>
      <AdminLayout>
        <div className="h-full flex flex-col max-w-[1200px] mx-auto">
          <div className="mb-8 flex-shrink-0">
            <h1
              className="font-headline text-2xl mb-1"
              style={{
                color: "var(--text-primary)",
                fontWeight: 600,
                letterSpacing: "0.04em",
              }}
            >
              Users
            </h1>
            <p
              className="font-body text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              Manage customer accounts and permissions
            </p>
          </div>
          <div className="flex gap-4 mb-4 flex-shrink-0">
            <span
              className="font-body text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              <strong style={{ color: "var(--text-primary)" }}>
                {users?.length ?? 0}
              </strong>{" "}
              total
            </span>
            <span
              className="font-body text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              <strong style={{ color: "var(--clay)" }}>{newUsersCount}</strong>{" "}
              new this week
            </span>
          </div>

          <div className="relative mb-4 max-w-sm flex-shrink-0">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search name, email, phone..."
              className="w-full h-10 pl-9 pr-4 rounded-xl font-body text-sm focus:outline-none"
              style={{
                backgroundColor: "var(--bg-surface)",
                border: "1.5px solid var(--border-default)",
                color: "var(--text-primary)",
              }}
            />
          </div>

          <div
            className="rounded-xl overflow-hidden flex-1 flex flex-col min-h-0"
            style={{
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border-default)",
            }}
          >
            <div className="overflow-auto flex-1 min-h-0">
              <table className="w-full">
                <thead className="sticky top-0 z-10">
                  <tr
                    style={{
                      borderBottom: "1px solid var(--border-default)",
                      backgroundColor: "var(--bg-elevated)",
                    }}
                  >
                    {[
                      "Name",
                      "Email",
                      "Phone",
                      "Joined",
                      "Points",
                      "Tier",
                      "Spent",
                      "Role",
                      "",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-2.5 text-left font-body text-[11px] uppercase tracking-wider whitespace-nowrap"
                        style={{ color: "var(--text-muted)", fontWeight: 500 }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((u: any) => {
                    const isAdmin = u.role === "admin";
                    return (
                      <tr
                        key={u.id}
                        className="border-b"
                        style={{ borderColor: "var(--border-default)" }}
                      >
                        <td
                          className="px-4 py-2.5 font-body text-sm"
                          style={{
                            color: "var(--text-primary)",
                            fontWeight: 500,
                          }}
                        >
                          {u.name}
                        </td>
                        <td
                          className="px-4 py-2.5 font-body text-sm"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {u.email}
                        </td>
                        <td
                          className="px-4 py-2.5 font-body text-sm whitespace-nowrap"
                          style={{
                            color: u.phone
                              ? "var(--text-secondary)"
                              : "var(--text-muted)",
                            fontStyle: u.phone ? "normal" : "italic",
                          }}
                        >
                          {u.phone ?? "Not provided"}
                        </td>
                        <td
                          className="px-4 py-2.5 font-body text-xs whitespace-nowrap"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {u.createdAt
                            ? format(new Date(u.createdAt), "MMM d, yyyy")
                            : "—"}
                        </td>
                        <td
                          className="px-4 py-2.5 font-body text-sm"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {u.loyaltyPoints ?? 0}
                        </td>
                        <td
                          className="px-4 py-2.5 font-body text-xs capitalize"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {u.membershipTier ?? "—"}
                        </td>
                        <td
                          className="px-4 py-2.5 font-body text-sm"
                          style={{
                            color: "var(--text-primary)",
                            fontWeight: 500,
                          }}
                        >
                          ₹{Number(u.totalSpent ?? 0).toLocaleString("en-IN")}
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className="font-body text-xs px-2.5 py-1 rounded-full"
                            style={{
                              backgroundColor: isAdmin
                                ? "var(--clay-subtle)"
                                : "var(--bg-elevated)",
                              color: isAdmin
                                ? "var(--clay)"
                                : "var(--text-muted)",
                              fontWeight: 500,
                            }}
                          >
                            {isAdmin ? "admin" : "user"}
                          </span>
                        </td>
                        <td className="px-4 py-2.5">
                          {u.id === currentUserId ? (
                            <span
                              className="font-body text-xs px-3 py-1"
                              style={{ color: "var(--text-muted)" }}
                            >
                              You
                            </span>
                          ) : (
                            <button
                              onClick={() => {
                                if (
                                  confirm(
                                    `${isAdmin ? "Remove admin from" : "Grant admin to"} ${u.name}?`,
                                  )
                                )
                                  toggleAdmin.mutate({
                                    id: u.id,
                                    role: isAdmin ? "user" : "admin",
                                  });
                              }}
                              className="flex items-center gap-1.5 font-body text-xs px-3 py-1.5 rounded-full min-h-[32px] whitespace-nowrap"
                              style={{
                                border: "1px solid var(--border-default)",
                                color: "var(--text-secondary)",
                              }}
                            >
                              {isAdmin ? (
                                <Shield size={11} />
                              ) : (
                                <ShieldCheck size={11} />
                              )}
                              {isAdmin ? "Demote" : "Make Admin"}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {isLoading && (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-4 py-12 text-center font-body text-sm"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Loading users…
                      </td>
                    </tr>
                  )}
                  {isError && (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-4 py-12 text-center font-body text-sm"
                        style={{ color: "var(--clay)" }}
                      >
                        Failed to load users
                      </td>
                    </tr>
                  )}
                  {!isLoading && !isError && !filtered.length && (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-4 py-12 text-center font-body text-sm"
                        style={{ color: "var(--text-muted)" }}
                      >
                        No users found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {!isLoading && !isError && (
              <div
                className="flex-shrink-0 flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t"
                style={{
                  borderColor: "var(--border-default)",
                  backgroundColor: "var(--bg-surface)",
                }}
              >
                <span
                  className="font-body text-xs"
                  style={{ color: "var(--text-muted)" }}
                >
                  {filtered.length === 0
                    ? "No users"
                    : `Showing ${rangeStart}–${rangeEnd} of ${filtered.length} users`}
                </span>

                <div className="flex items-center gap-4 flex-wrap">
                  <div
                    className="flex items-center gap-2 font-body text-xs"
                    style={{ color: "var(--text-muted)" }}
                  >
                    <span id="users-rows-per-page-label">Rows per page</span>
                    <Select
                      value={String(pageSize)}
                      onValueChange={(v) => handlePageSizeChange(Number(v))}
                    >
                      <SelectTrigger
                        aria-labelledby="users-rows-per-page-label"
                        className="w-[64px] h-7 px-2.5"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="min-w-[64px]">
                        {PAGE_SIZE_OPTIONS.map((n) => (
                          <SelectItem
                            key={n}
                            value={String(n)}
                            className="py-1.5 pl-7 pr-2.5"
                          >
                            {n}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <Pagination
                    page={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </AdminLayout>
    </AdminGuard>
  );
}
