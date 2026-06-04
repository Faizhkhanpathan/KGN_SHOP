// client/src/pages/Admin/ManageUsers.jsx
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useGetAllUsersQuery, useDeleteUserMutation, useUpdateProfileMutation } from '../../redux/api/usersApi';
import { Trash2, UserCog, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

const ManageUsers = () => {
  const [page, setPage] = useState(1);
  const { userInfo } = useSelector(state => state.auth);
  const { data, isLoading, refetch } = useGetAllUsersQuery(page, {
    skip: !userInfo?.token || userInfo?.role !== 'admin',
  });
  const [deleteUser] = useDeleteUserMutation();
  const [updateUser] = useUpdateProfileMutation(); // Reusing the profile update mutation but requires admin to change roles

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await deleteUser(id).unwrap();
        toast.success('User deleted successfully');
        refetch();
      } catch (err) {
        toast.error('Failed to delete user');
      }
    }
  };

  const handleToggleRole = async (userId, currentRole) => {
    // Note: This requires a specific backend route allowing admins to update user roles. 
    // Assuming PUT /api/users/:id exists, but here we might just simulate it if not fully implemented in the backend mock.
    toast.error('Role update requires specific admin route modification. (Mocked)');
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold font-heading text-gray-900 mb-6 border-b pb-4">Manage Users</h2>

      <div className="overflow-x-auto bg-white rounded-xl border border-gray-200">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 font-bold text-gray-900">User</th>
              <th className="px-6 py-4 font-bold text-gray-900">Email</th>
              <th className="px-6 py-4 font-bold text-gray-900">Role</th>
              <th className="px-6 py-4 font-bold text-gray-900">Verified</th>
              <th className="px-6 py-4 font-bold text-gray-900">Joined</th>
              <th className="px-6 py-4 font-bold text-gray-900 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading ? (
               <tr><td colSpan="6" className="text-center py-8">Loading...</td></tr>
            ) : data?.users?.map((user) => (
              <tr key={user._id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}&background=random`} alt="" className="w-8 h-8 rounded-full border object-cover" />
                    <span className="font-semibold text-gray-900">{user.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-500">{user.email}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'}`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {user.isVerified ? (
                    <span className="text-green-600 flex items-center gap-1"><Check className="w-4 h-4" /> Yes</span>
                  ) : (
                    <span className="text-red-500 flex items-center gap-1"><X className="w-4 h-4" /> No</span>
                  )}
                </td>
                <td className="px-6 py-4 text-gray-500">{user.createdAt.substring(0, 10)}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => handleToggleRole(user._id, user.role)}
                      className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded transition"
                      title={user.role === 'admin' ? 'Demote to Customer' : 'Promote to Admin'}
                    >
                      <UserCog className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(user._id)}
                      className="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded transition"
                      title="Delete User"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data?.pages > 1 && (
        <div className="flex justify-center mt-6 gap-2">
          {[...Array(data.pages).keys()].map(x => (
             <button 
               key={x+1} 
               onClick={() => setPage(x+1)}
               className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${page === x+1 ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
             >
               {x+1}
             </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
