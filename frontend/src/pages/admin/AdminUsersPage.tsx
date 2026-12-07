import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import api, { getErrorMessage } from '../../services/api';

interface AdminUserRow {
  id: number;
  full_name: string;
  email: string;
  role: 'student' | 'club_head' | 'admin';
  is_active: boolean;
  assigned_clubs?: Array<{ id: number; name: string }>;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const loadUsers = async () => {
    const params: Record<string, string> = {};
    if (roleFilter) params.role = roleFilter;
    if (search.trim()) params.search = search.trim();
    const res = await api.get<{ users: AdminUserRow[] }>('/admin/users', { params });
    setUsers(res.data.users);
  };

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  const updateUser = async (id: number, body: { is_active?: boolean; role?: string }) => {
    setMsg(null);
    try {
      await api.patch(`/admin/users/${id}`, body);
      await loadUsers();
    } catch (err) {
      setMsg(getErrorMessage(err));
    }
  };

  return (
    <DashboardLayout
      title="User Management"
      subtitle="Manage student and club head accounts, roles, and account status"
    >
      <div className="space-y-4">
        {msg && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
            {msg}
          </div>
        )}

        <div className="glass-panel rounded-2xl p-4 flex flex-wrap gap-3 items-center">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
              placeholder="Search name or email..."
              className="pl-8 pr-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl bg-[#111827] border border-white/10 px-3 py-2 text-xs"
          >
            <option value="">All Roles</option>
            <option value="student">Student</option>
            <option value="club_head">Club Head</option>
            <option value="admin">Admin</option>
          </select>
          <button
            type="button"
            onClick={loadUsers}
            className="px-4 py-2 rounded-xl bg-[#fbcfe8] text-[#011d17] font-bold text-xs"
          >
            Search
          </button>
        </div>

        <div className="glass-panel rounded-3xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 text-white/60">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="p-4 font-semibold">{u.full_name}</td>
                  <td className="p-4 text-white/70">{u.email}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/10 uppercase text-[10px]">
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={u.is_active ? 'text-[#2DD4BF]' : 'text-rose-300'}>
                      {u.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="p-4 flex flex-wrap gap-2">
                    {u.role !== 'admin' && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            updateUser(u.id, {
                              role: u.role === 'student' ? 'club_head' : 'student',
                            })
                          }
                          className="px-3 py-1 rounded-lg bg-[#A78BFA]/20 text-[#A78BFA] hover:bg-[#A78BFA]/30"
                        >
                          {u.role === 'student' ? 'Make Club Head' : 'Set Student'}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateUser(u.id, { is_active: !u.is_active })}
                          className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15"
                        >
                          {u.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
