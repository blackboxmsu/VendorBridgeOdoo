import { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../store/slices/authSlice';
import { Users as UsersIcon, Edit2, Trash2, UserCheck, UserX } from 'lucide-react';
import { formatDate } from '../../lib/utils';
import { Card, CardHeader, CardTitle, Badge, EmptyState, LoadingPage, Modal, Alert } from '../../components/shared';
import baseApi from '../../store/api/baseApi';

const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query({ query: () => '/users', providesTags: ['Users'] }),
    updateUser: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/users/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Users']
    }),
    deleteUser: builder.mutation({
      query: (id) => ({ url: `/users/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Users']
    }),
  }),
  overrideExisting: false,
});

const { useGetUsersQuery, useUpdateUserMutation, useDeleteUserMutation } = usersApi;

export default function Users() {
  const currentUser = useSelector(selectCurrentUser);
  const { data, isLoading } = useGetUsersQuery();
  const [updateUser] = useUpdateUserMutation();
  const [deleteUser, { isLoading: deleting }] = useDeleteUserMutation();
  const [deleteId, setDeleteId] = useState(null);
  const [success, setSuccess] = useState('');

  const users = data?.data || [];

  const handleToggleActive = async (u) => {
    await updateUser({ id: u._id, isActive: !u.isActive });
  };

  const handleDelete = async () => {
    await deleteUser(deleteId).unwrap();
    setDeleteId(null);
    setSuccess('User deleted');
    setTimeout(() => setSuccess(''), 3000);
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      <div>
        <h1 className="page-title">User Management</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">Admin-only: manage system users</p>
      </div>

      {success && <Alert type="success">{success}</Alert>}

      <Card>
        <div className="overflow-x-auto">
          {isLoading ? <LoadingPage /> : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--border))]">
                  {['User', 'Email', 'Role', 'Phone', 'Country', 'Joined', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr><td colSpan={8}><EmptyState icon={UsersIcon} title="No users found" description="Users who register will appear here" /></td></tr>
                ) : users.map(u => (
                  <tr key={u._id} className="table-row">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-emerald-500/30 flex items-center justify-center text-xs font-bold text-emerald-400 flex-shrink-0">
                          {u.firstName?.[0]}{u.lastName?.[0]}
                        </div>
                        <div>
                          <div className="font-medium text-[hsl(var(--foreground))]">{u.firstName} {u.lastName}</div>
                          {u._id === currentUser?._id && <div className="text-[10px] text-emerald-400">You</div>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[hsl(var(--muted-foreground))]">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className="badge-blue capitalize">{u.role?.replace('_', ' ')}</span>
                    </td>
                    <td className="px-4 py-3 text-[hsl(var(--foreground))]">{u.phone || '—'}</td>
                    <td className="px-4 py-3 text-[hsl(var(--foreground))]">{u.country || '—'}</td>
                    <td className="px-4 py-3 text-[hsl(var(--muted-foreground))]">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <Badge status={u.isActive ? 'active' : 'blocked'} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => handleToggleActive(u)} disabled={u._id === currentUser?._id}
                          className="btn-ghost p-1.5 rounded-lg" title={u.isActive ? 'Deactivate' : 'Activate'}>
                          {u.isActive ? <UserX size={14} className="text-red-400" /> : <UserCheck size={14} className="text-emerald-400" />}
                        </button>
                        <button onClick={() => setDeleteId(u._id)} disabled={u._id === currentUser?._id}
                          className="btn-ghost p-1.5 rounded-lg text-red-400" title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Delete Confirm */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete User">
        <div className="space-y-4">
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Are you sure? This action cannot be undone.</p>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setDeleteId(null)} className="btn-secondary text-sm">Cancel</button>
            <button onClick={handleDelete} disabled={deleting}
              className="px-4 py-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-sm transition-colors">
              {deleting ? 'Deleting...' : 'Delete User'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
