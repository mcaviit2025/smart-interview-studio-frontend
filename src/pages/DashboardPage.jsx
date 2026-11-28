import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { sessionApi } from '../api/sessionApi';
import { 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  ArrowRight, 
  Calendar, 
  Layers, 
  AlertCircle,
  FileText,
  RefreshCw
} from 'lucide-react';
import { getUserFriendlyMessage } from '../utils/userMessages';

export const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSession, setActiveSession] = useState(null);
  const [dashboardError, setDashboardError] = useState('');
  const initialLoadStarted = useRef(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    setDashboardError('');
    try {
      const [statsRes, historyRes] = await Promise.all([
        sessionApi.getUserStats(),
        sessionApi.getUserHistory(0, 10),
      ]);

      setStats(statsRes.data);
      const sessions = historyRes.data?.content || [];
      setHistory(sessions);

      // Check if there is an active session
      const ongoing = sessions.find(
        (s) => s.status === 'PENDING' || s.status === 'PROCESSING'
      );
      setActiveSession(ongoing || null);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      setDashboardError(
        getUserFriendlyMessage(err, 'We could not load your dashboard. Please try again.')
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialLoadStarted.current) return;
    initialLoadStarted.current = true;
    fetchDashboardData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-gray-900">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              Welcome back, <span className="gradient-text">{user?.name}</span> 👋
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              Track your interview preparation statistics and past mock sessions.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchDashboardData}
              className="p-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-white border border-gray-800 transition-colors"
              title="Refresh Stats"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <Link
              to="/generate"
              className="btn-primary flex items-center gap-2 text-sm shadow-md"
            >
              <Sparkles className="w-4 h-4" />
              <span>Prepare Interview</span>
            </Link>
          </div>
        </div>

        {dashboardError && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
              <div>
                <p className="font-semibold text-red-800">Dashboard details are unavailable</p>
                <p className="mt-1 text-red-700">{dashboardError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={fetchDashboardData}
              disabled={loading}
              className="inline-flex items-center gap-2 self-start rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-800 hover:bg-red-100 disabled:opacity-60 sm:self-center"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Try again
            </button>
          </div>
        )}

        {/* Active Session Alert Banner (if recovering session) */}
        {activeSession && (
          <div className="p-4 rounded-2xl bg-primary-950/40 border border-primary-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pulse-slow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-600/20 text-primary-400 flex items-center justify-center flex-shrink-0">
                <Loader2 className="w-5 h-5 animate-spin" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">
                  Active Interview Generation in Progress
                </h4>
                <p className="text-xs text-gray-400">
                  Target Role: <strong className="text-primary-300">{activeSession.jobRole}</strong> ({activeSession.progressStage || 'Processing'})
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate(`/processing/${activeSession.id}`)}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-primary-600 hover:bg-primary-500 text-white flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>View Live Progress</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Top Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Daily Quota Card */}
          <div className="glass-card p-6 relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Daily Quota
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                stats?.canGenerateToday
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                  : 'bg-red-950 text-red-400 border border-red-500/30'
              }`}>
                {stats?.canGenerateToday ? 'Available' : 'Exhausted'}
              </span>
            </div>

            <div className="text-3xl font-extrabold text-white mb-2">
              {stats?.dailyGenerationsUsed ?? 0}{' '}
              <span className="text-base font-normal text-gray-500">
                / {stats?.dailyGenerationLimit ?? 1} Used
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-gray-800 rounded-full h-2 mb-3 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  stats?.dailyGenerationsUsed >= stats?.dailyGenerationLimit
                    ? 'bg-red-500'
                    : 'bg-primary-500'
                }`}
                style={{
                  width: `${Math.min(
                    100,
                    ((stats?.dailyGenerationsUsed || 0) / (stats?.dailyGenerationLimit || 1)) * 100
                  )}%`,
                }}
              ></div>
            </div>

            <p className="text-[11px] text-gray-500 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Resets daily at midnight UTC
            </p>
          </div>

          {/* Completed Sessions */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Completed Mocks
              </span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-3xl font-extrabold text-white mb-1">
              {stats?.completedSessions ?? 0}
            </div>
            <p className="text-xs text-gray-500">Successfully generated sets</p>
          </div>

          {/* Total Sessions Attempted */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Total Sessions
              </span>
              <Layers className="w-4 h-4 text-primary-400" />
            </div>
            <div className="text-3xl font-extrabold text-white mb-1">
              {stats?.totalSessions ?? 0}
            </div>
            <p className="text-xs text-gray-500">Lifetime mock interviews</p>
          </div>

          {/* Account Role */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Account Status
              </span>
              <span className="text-xs px-2 py-0.5 rounded-md bg-accent-950 text-accent-300 font-mono border border-accent-500/30">
                {user?.role || 'USER'}
              </span>
            </div>
            <div className="text-lg font-bold text-white mb-1 truncate">
              {user?.email}
            </div>
            <p className="text-xs text-gray-500">Active member</p>
          </div>
        </div>

        {/* Preparation History Section */}
        <div className="glass-card p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Preparation History</h2>
              <p className="text-xs text-gray-400">Review, practice, and re-download your past sessions.</p>
            </div>
          </div>

          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center">
              <Loader2 className="w-8 h-8 text-primary-500 animate-spin mb-3" />
              <p className="text-xs text-gray-500">Loading interview sessions...</p>
            </div>
          ) : history.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-gray-800 rounded-2xl">
              <FileText className="w-10 h-10 text-gray-600 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-gray-300 mb-1">No interview sessions yet</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto mb-4">
                Upload your resume and generate your first set of personalized interview questions today.
              </p>
              <Link to="/generate" className="btn-primary text-xs py-2 px-4 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Create Mock Interview</span>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-800 text-xs text-gray-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Role & Experience</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Questions</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/60">
                  {history.map((session) => (
                    <tr key={session.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-white">{session.jobRole}</div>
                        <div className="text-xs text-gray-500">
                          {session.experienceLevel} • {session.technologies?.slice(0, 3).join(', ')}
                          {session.technologies?.length > 3 && ` +${session.technologies.length - 3}`}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {session.status === 'COMPLETED' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                            <CheckCircle2 className="w-3 h-3" /> Completed
                          </span>
                        )}
                        {session.status === 'PROCESSING' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-primary-950 text-primary-400 border border-primary-500/30">
                            <Loader2 className="w-3 h-3 animate-spin" /> Processing
                          </span>
                        )}
                        {session.status === 'PENDING' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-yellow-950 text-yellow-400 border border-yellow-500/30">
                            <Clock className="w-3 h-3" /> Queued
                          </span>
                        )}
                        {session.status === 'FAILED' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-950 text-red-400 border border-red-500/30">
                            <XCircle className="w-3 h-3" /> Failed
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-gray-300">
                        {session.questionCount || 10} Questions
                      </td>

                      <td className="py-3.5 px-4 text-xs text-gray-500">
                        {new Date(session.createdAt).toLocaleDateString()}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        {session.status === 'COMPLETED' ? (
                          <Link
                            to={`/results/${session.id}`}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary-600/20 text-primary-300 hover:bg-primary-600 hover:text-white border border-primary-500/30 transition-all inline-flex items-center gap-1"
                          >
                            <span>View Questions</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        ) : session.status === 'PROCESSING' || session.status === 'PENDING' ? (
                          <Link
                            to={`/processing/${session.id}`}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary-600 text-white hover:bg-primary-500 transition-all inline-flex items-center gap-1"
                          >
                            <span>Resume</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        ) : (
                          <span className="text-xs text-gray-500">Quota not consumed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
