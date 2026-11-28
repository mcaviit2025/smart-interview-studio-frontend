import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { 
  Users, 
  Settings, 
  Activity, 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  Save, 
  UserCheck, 
  UserX,
  RefreshCw,
  Sliders,
  Sparkles
} from 'lucide-react';
import { notifications } from '../../utils/notifications';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Editable Daily Limit Form
  const [dailyLimit, setDailyLimit] = useState('1');
  const [savingLimit, setSavingLimit] = useState(false);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, settingsRes] = await Promise.all([
        adminApi.getStats(),
        adminApi.getUsers(0, 50),
        adminApi.getSettings(),
      ]);

      setStats(statsRes.data);
      setUsers(usersRes.data?.content || []);
      setSettings(settingsRes.data || []);

      const limitSetting = settingsRes.data?.find((s) => s.key === 'daily_generation_limit');
      if (limitSetting) {
        setDailyLimit(limitSetting.value);
      }
    } catch (err) {
      console.error('Failed to load admin dashboard:', err);
      notifications.error('We could not load the admin dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleUpdateLimit = async (e) => {
    e.preventDefault();
    setSavingLimit(true);
    try {
      await adminApi.updateSetting(
        'daily_generation_limit',
        dailyLimit,
        'Maximum interview generations per user per day'
      );
      notifications.success(`Daily limit updated to ${dailyLimit} generation(s) per user.`);
      fetchAdminData();
    } catch (err) {
      notifications.error('We could not update the daily limit. Please try again.');
    } finally {
      setSavingLimit(false);
    }
  };

  const handleToggleUserStatus = async (userId, currentStatus) => {
    try {
      await adminApi.toggleUserStatus(userId);
      notifications.success(`User ${currentStatus ? 'disabled' : 'activated'}.`);
      fetchAdminData();
    } catch (err) {
      notifications.error('We could not change this user status. Please try again.');
    }
  };

  const handleToggleUserRole = async (userId, currentRole) => {
    const newRole = currentRole === 'ADMIN' ? 'USER' : 'ADMIN';
    try {
      await adminApi.updateUserRole(userId, newRole);
      notifications.success(`User role changed to ${newRole}.`);
      fetchAdminData();
    } catch (err) {
      notifications.error('We could not update this user role. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-accent-500 animate-spin mb-4" />
        <p className="text-gray-400 text-sm">Loading admin dashboard...</p>
      </div>
    );
  }

  const successRate = stats?.totalSessions > 0
    ? Math.round((stats.completedSessions / stats.totalSessions) * 100)
    : 100;

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-900 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-950/80 border border-accent-500/30 text-accent-300 text-xs font-semibold mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Management Portal</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">Platform Control & Analytics</h1>
            <p className="text-xs text-gray-400">Configure global limits, manage accounts, and view telemetry.</p>
          </div>

          <button
            onClick={fetchAdminData}
            className="p-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-white border border-gray-800 transition-colors self-start sm:self-auto flex items-center gap-2 text-xs"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh Telemetry</span>
          </button>
        </div>

        {/* Global Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-400 uppercase">Total Users</span>
              <Users className="w-4 h-4 text-primary-400" />
            </div>
            <div className="text-3xl font-extrabold text-white mb-1">{stats?.totalUsers || 0}</div>
            <p className="text-xs text-emerald-400 font-medium">{stats?.activeUsers || 0} active</p>
          </div>

          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-400 uppercase">Total Sessions</span>
              <Activity className="w-4 h-4 text-accent-400" />
            </div>
            <div className="text-3xl font-extrabold text-white mb-1">{stats?.totalSessions || 0}</div>
            <p className="text-xs text-gray-500">{stats?.generationsToday || 0} generated today</p>
          </div>

          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-400 uppercase">AI Success Rate</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-3xl font-extrabold text-emerald-400 mb-1">{successRate}%</div>
            <p className="text-xs text-gray-500">{stats?.failedSessions || 0} failed generations</p>
          </div>

          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-400 uppercase">Daily Quota Rule</span>
              <Sliders className="w-4 h-4 text-yellow-400" />
            </div>
            <div className="text-3xl font-extrabold text-white mb-1">{dailyLimit} / user</div>
            <p className="text-xs text-gray-500">Midnight UTC reset</p>
          </div>
        </div>

        {/* Setting Configuration Card */}
        <div className="glass-card p-6 space-y-6">
          <div className="flex items-center gap-2 border-b border-gray-800 pb-3">
            <Settings className="w-5 h-5 text-accent-400" />
            <h2 className="text-lg font-bold text-white">Global Quota & Application Settings</h2>
          </div>

          <form onSubmit={handleUpdateLimit} className="max-w-xl space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Daily Successful Generation Limit (Per User)
              </label>
              <p className="text-xs text-gray-500 mb-3">
                Controls how many successful AI interview sets a user can generate within each 24-hour UTC window. Failed attempts never count toward this quota.
              </p>
              <div className="flex gap-3">
                <input
                  type="number"
                  min="1"
                  max="50"
                  required
                  value={dailyLimit}
                  onChange={(e) => setDailyLimit(e.target.value)}
                  className="input-field w-32 font-bold text-base"
                />
                <button
                  type="submit"
                  disabled={savingLimit}
                  className="btn-primary text-xs py-2 px-5 flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingLimit ? 'Saving...' : 'Update Quota'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* User Management Table */}
        <div className="glass-card p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-gray-800 pb-3">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary-400" />
              <h2 className="text-lg font-bold text-white">Registered Users ({users.length})</h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-800 text-xs text-gray-500 uppercase tracking-wider">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Provider</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Joined</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white">{u.name}</div>
                      <div className="text-xs text-gray-500">{u.email}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-gray-900 border border-gray-800 text-gray-300">
                        {u.provider}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                        u.role === 'ADMIN'
                          ? 'bg-accent-950 text-accent-300 border border-accent-500/40'
                          : 'bg-gray-800 text-gray-300'
                      }`}>
                        {u.role}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      {u.active ? (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-red-400">
                          <XCircle className="w-3.5 h-3.5" /> Disabled
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-xs text-gray-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleToggleUserRole(u.id, u.role)}
                        className="px-2.5 py-1 rounded-lg text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 transition-colors"
                        title="Toggle Admin / User"
                      >
                        {u.role === 'ADMIN' ? 'Demote to User' : 'Promote to Admin'}
                      </button>

                      <button
                        onClick={() => handleToggleUserStatus(u.id, u.active)}
                        className={`px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                          u.active
                            ? 'bg-red-950/40 text-red-300 border-red-500/30 hover:bg-red-900/40'
                            : 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30 hover:bg-emerald-900/40'
                        }`}
                      >
                        {u.active ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
