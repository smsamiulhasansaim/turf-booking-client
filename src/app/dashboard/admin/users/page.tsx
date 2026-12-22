"use client";
import { useMemo, useState } from "react";
import DashboardShell, { ADMIN_LINKS } from "@/components/dashboard/DashboardShell";
import { Badge, Empty, ErrorBox, Loading, Pagination } from "@/components/ui/States";
import { useList } from "@/hooks/useList";
import { api, errMsg } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { idOf, type Role, type User } from "@/lib/types";

const LIMIT = 10;

export default function AdminUsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const { items: all, loading, error, reload } = useList<User>("/admin/users", {});

  // API returns all users; search/filter/pagination are client-side.
  const filtered = useMemo(() => all.filter((u) =>
    (!role || u.role === role) &&
    (!search || `${u.name} ${u.email}`.toLowerCase().includes(search.toLowerCase()))), [all, role, search]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / LIMIT));
  const safePage = Math.min(page, totalPages);
  const items = filtered.slice((safePage - 1) * LIMIT, safePage * LIMIT);

  async function changeRole(u: User, next: Role) {
    if (next === u.role) return;
    if (!confirm(`Change ${u.name}'s role from ${u.role} to ${next}?`)) { void reload(); return; }
    try {
      await api(`/admin/users/${idOf(u)}/role`, { method: "PATCH", body: JSON.stringify({ role: next }) });
      setNotice(`${u.name} is now ${next}.`);
      void reload();
    } catch (e) { setNotice(errMsg(e)); void reload(); }
  }

  return (
    <DashboardShell title="Admin" roles={["admin"]} links={ADMIN_LINKS}>
      <h1>Users</h1>
      <form className="filters" onSubmit={(e) => e.preventDefault()}>
        <label className="field field-grow"><span>Search</span>
          <input type="search" placeholder="Name or email…" value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></label>
        <label className="field"><span>Role</span>
          <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
            <option value="">All roles</option><option value="player">Player</option>
            <option value="owner">Owner</option><option value="admin">Admin</option>
          </select></label>
      </form>
      {notice && <p className="alert alert-ok" role="status">{notice}</p>}
      {loading ? <Loading label="Loading users…" />
        : error ? <ErrorBox message={error} onRetry={reload} />
        : items.length === 0 ? <Empty title="No users found" />
        : (
          <>
            <div className="table-wrap"><table className="table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Change role</th></tr></thead>
              <tbody>{items.map((u) => (
                <tr key={idOf(u)}>
                  <td data-label="Name">{u.name}</td>
                  <td data-label="Email">{u.email}</td>
                  <td data-label="Role"><Badge value={u.role} /></td>
                  <td data-label="Joined">{fmtDate(u.createdAt)}</td>
                  <td data-label="Change role">
                    <select aria-label={`Role for ${u.name}`} value={u.role}
                      onChange={(e) => changeRole(u, e.target.value as Role)}
                      style={{ padding: "7px 10px", borderRadius: 10, border: "1px solid var(--border)" }}>
                      <option value="player">Player</option>
                      <option value="owner">Owner</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                </tr>))}
              </tbody>
            </table></div>
            <Pagination page={safePage} totalPages={totalPages} onPage={setPage} />
          </>
        )}
    </DashboardShell>
  );
}
