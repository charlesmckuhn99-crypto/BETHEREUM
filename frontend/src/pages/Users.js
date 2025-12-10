import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Users as UsersIcon } from 'lucide-react';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await api.getUsers();
      setUsers(data);
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-zinc-400">Loading users...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="users-page">
      {/* Header */}
      <div>
        <h1
          className="text-4xl font-semibold tracking-tight"
          style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}
        >
          User Management
        </h1>
        <p className="text-zinc-500 mt-1">View and manage all platform users</p>
      </div>

      {/* Users table */}
      <div
        className="rounded-md border overflow-hidden"
        style={{
          backgroundColor: '#121214',
          borderColor: '#27272a'
        }}
      >
        {users.length === 0 ? (
          <div className="text-center py-12 text-zinc-500">No users found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead
                className="border-b"
                style={{
                  backgroundColor: '#1c1c1f',
                  borderColor: '#27272a'
                }}
              >
                <tr>
                  <th
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: '#a1a1aa' }}
                  >
                    Name
                  </th>
                  <th
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: '#a1a1aa' }}
                  >
                    Email
                  </th>
                  <th
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: '#a1a1aa' }}
                  >
                    Role
                  </th>
                  <th
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: '#a1a1aa' }}
                  >
                    Organization
                  </th>
                  <th
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: '#a1a1aa' }}
                  >
                    Joined
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, index) => (
                  <tr
                    key={user.id}
                    className="border-b hover:bg-zinc-800/50 transition-colors"
                    style={{ borderColor: '#27272a' }}
                    data-testid={`user-row-${index}`}
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center"
                          style={{
                            backgroundColor:
                              user.role === 'lender'
                                ? '#10b98120'
                                : user.role === 'borrower'
                                ? '#3b82f620'
                                : '#f59e0b20'
                          }}
                        >
                          <UsersIcon
                            size={20}
                            style={{
                              color:
                                user.role === 'lender'
                                  ? '#10b981'
                                  : user.role === 'borrower'
                                  ? '#3b82f6'
                                  : '#f59e0b'
                            }}
                          />
                        </div>
                        <div>
                          <div className="font-medium text-zinc-100">{user.full_name}</div>
                          <div className="text-xs text-zinc-500 font-mono">{user.id.slice(0, 8)}...</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-zinc-300">{user.email}</td>
                    <td className="px-4 py-4">
                      <span
                        className="px-2 py-1 text-xs rounded uppercase font-medium"
                        style={{
                          backgroundColor:
                            user.role === 'lender'
                              ? '#10b98120'
                              : user.role === 'borrower'
                              ? '#3b82f620'
                              : '#f59e0b20',
                          color:
                            user.role === 'lender'
                              ? '#10b981'
                              : user.role === 'borrower'
                              ? '#3b82f6'
                              : '#f59e0b'
                        }}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-zinc-300">
                      {user.organization || (
                        <span className="text-zinc-600 italic">No organization</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-sm text-zinc-400">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}