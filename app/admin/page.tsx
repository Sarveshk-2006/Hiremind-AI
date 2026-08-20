'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { apiClient, UserProfile } from '@/lib/api-client';
import { ShieldCheck, LogOut, ArrowLeft, Users, UserCheck, UserX, Loader2, AlertCircle, RefreshCw } from 'lucide-react';

export default function AdminDashboardPage() {
  const { currentUser, logout } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await apiClient.adminGetUsers();
      setUsers(res.users);
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || 'Failed to fetch user directory.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (userId: string, newRole: string) => {
    setUpdatingUserId(userId);
    setErrorMsg(null);
    try {
      const res = await apiClient.adminUpdateRole(userId, newRole);
      setUsers((prev) => prev.map((u) => (u.id === userId ? res.user : u)));
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || 'Failed to update user role.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleStatusToggle = async (userId: string, currentStatus: boolean) => {
    setUpdatingUserId(userId);
    setErrorMsg(null);
    try {
      const res = await apiClient.adminUpdateStatus(userId, !currentStatus);
      setUsers((prev) => prev.map((u) => (u.id === userId ? res.user : u)));
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || 'Failed to update user status.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
        
        {/* Header */}
        <header className="border-b border-slate-800 bg-slate-900/60 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1 text-xs font-semibold">
              <ArrowLeft className="w-4 h-4" /> Home
            </Link>
            <h1 className="font-extrabold text-base text-white tracking-tight flex items-center gap-2">
              Admin User Management Console
              <span className="text-[10px] font-mono uppercase bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded border border-rose-500/30 font-bold">
                ADMIN PRIVILEGES
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => fetchUsers()}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Refresh User List"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => logout()}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-600/20 text-slate-300 hover:text-rose-300 text-xs font-semibold flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl mx-auto w-full p-6 space-y-6">
          
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                <Users className="w-6 h-6 text-brand-400" /> System Users ({users.length})
              </h2>
              <p className="text-xs text-slate-400">Manage user roles, authorization levels, and account status.</p>
            </div>

            <div className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Authenticated as {currentUser?.email}
            </div>
          </div>

          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium flex items-center justify-between">
              <span className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> {errorMsg}
              </span>
              <button onClick={() => setErrorMsg(null)} className="hover:underline text-[11px]">
                Dismiss
              </button>
            </div>
          )}

          {/* User Directory Table */}
          <div className="rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden">
            {isLoading ? (
              <div className="p-12 text-center text-slate-400 flex items-center justify-center gap-3">
                <Loader2 className="w-6 h-6 text-brand-500 animate-spin" />
                <span className="text-sm font-semibold">Loading user directory from database...</span>
              </div>
            ) : users.length === 0 ? (
              <div className="p-12 text-center text-slate-400 text-sm italic">
                No user records found in database.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-4">User</th>
                      <th className="px-6 py-4">Role</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Joined</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="px-6 py-4 font-medium text-white flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-brand-600/30 border border-brand-500/40 flex items-center justify-center font-bold text-brand-300">
                            {user.firstName?.[0]}
                          </div>
                          <div>
                            <div className="font-bold text-white">{user.firstName} {user.lastName}</div>
                            <div className="text-[11px] text-slate-400 font-mono">{user.email}</div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <select
                            disabled={updatingUserId === user.id}
                            value={user.role}
                            onChange={(e) => handleRoleChange(user.id, e.target.value)}
                            className="bg-slate-950 border border-slate-700 text-xs font-semibold text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-50"
                          >
                            <option value="candidate">candidate</option>
                            <option value="recruiter">recruiter</option>
                            <option value="hiring_manager">hiring_manager</option>
                            <option value="interviewer">interviewer</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              user.isActive
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                                : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                            }`}
                          >
                            {user.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>

                        <td className="px-6 py-4 font-mono text-[11px] text-slate-400">
                          {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <button
                            disabled={updatingUserId === user.id}
                            onClick={() => handleStatusToggle(user.id, user.isActive)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 ml-auto disabled:opacity-50 ${
                              user.isActive
                                ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            }`}
                          >
                            {user.isActive ? (
                              <>
                                <UserX className="w-3.5 h-3.5" /> Deactivate
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3.5 h-3.5" /> Activate
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </main>
      </div>
    </ProtectedRoute>
  );
}
