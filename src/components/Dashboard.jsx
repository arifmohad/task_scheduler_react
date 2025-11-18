import React, { useEffect, useState } from "react";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchDashboardData = async (isBackgroundUpdate = false) => {
    try {
      // Only show loading for initial load, not background updates
      if (!isBackgroundUpdate) {
        setLoading(true);
        setLogsLoading(true);
      } else {
        setIsUpdating(true); // Show subtle update indicator for background updates
      }
      
      // Fetch dashboard stats
      const statsResponse = await fetch("http://127.0.0.1:8000/api/dashboard-stats/");
      const statsData = await statsResponse.json();
      setStats(statsData);

      // Fetch recent execution logs
      const logsResponse = await fetch("http://127.0.0.1:8000/api/execution-history/?limit=5");
      const logsData = await logsResponse.json();
      setRecentLogs(logsData.results || logsData.slice(0, 5) || []);
      
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      if (!isBackgroundUpdate) {
        setLoading(false);
        setLogsLoading(false);
      } else {
        // Hide update indicator after a short delay
        setTimeout(() => setIsUpdating(false), 500);
      }
    }
  };

  useEffect(() => {
    fetchDashboardData(false); // First call - show loading

    const interval = setInterval(() => {
      fetchDashboardData(true); // Background updates - no loading
    }, 5000); // Live update every 5 seconds

    return () => clearInterval(interval); // Cleanup
  }, []);

  const getStatusBadge = (status) => {
    const statusConfig = {
      success: { color: "bg-green-500/20 text-green-400 border-green-500/30", icon: "✅" },
      failed: { color: "bg-red-500/20 text-red-400 border-red-500/30", icon: "❌" },
      running: { color: "bg-blue-500/20 text-blue-400 border-blue-500/30", icon: "🔄" },
      pending: { color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30", icon: "⏳" }
    };
    
    const config = statusConfig[status] || { color: "bg-gray-500/20 text-gray-400 border-gray-500/30", icon: "❓" };
    
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${config.color}`}>
        <span className="mr-1">{config.icon}</span>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const formatLogMessage = (log) => {
    if (!log.log) return "No log output";
    return log.log.length > 50 ? log.log.substring(0, 50) + "..." : log.log;
  };

  if (loading) {
    return (
      <div className="min-h-screen w-screen bg-gradient-to-br from-gray-900 to-gray-800 flex justify-center items-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-gray-300 text-lg">Loading Analytics...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen w-screen bg-gradient-to-br from-gray-900 to-gray-800 flex justify-center items-center">
        <div className="text-center">
          <div className="text-red-400 text-6xl mb-4">⚠️</div>
          <p className="text-gray-300 text-lg mb-4">Failed to load dashboard data</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all duration-200"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const StatCard = ({ label, value, icon, color, trend }) => (
    <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700/50 hover:border-gray-600/50 transition-all duration-300 hover:transform hover:scale-105 group">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl ${color} bg-opacity-10 group-hover:bg-opacity-20 transition-all`}>
          {icon}
        </div>
        {trend && (
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${trend > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="text-gray-400 text-sm font-medium mb-2">{label}</p>
      <p className="text-3xl font-bold text-white">{value}</p>
    </div>
  );

  const ProgressBar = ({ percentage, color }) => (
    <div className="w-full bg-gray-700 rounded-full h-2">
      <div 
        className={`h-2 rounded-full ${color} transition-all duration-1000 ease-out`}
        style={{ width: `${percentage}%` }}
      ></div>
    </div>
  );

  return (
    <div className="min-h-screen w-screen bg-gradient-to-br from-gray-900 to-gray-800 p-6">
      {/* Header Section with Update Indicator */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 relative">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-2">
              Analytics Dashboard
            </h1>
            {isUpdating && (
              <div className="flex items-center gap-2 text-green-400 text-sm">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Updating...</span>
              </div>
            )}
          </div>
          <p className="text-gray-400">Real-time insights and performance metrics</p>
        </div>
        <button
          onClick={() => window.location.href = "/"}
          className="mt-4 lg:mt-0 bg-gray-700/50 hover:bg-gray-600/50 text-white px-6 py-3 rounded-xl border border-gray-600/50 hover:border-gray-500/50 transition-all duration-200 flex items-center gap-2 backdrop-blur-lg"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Tasks
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          label="Total Tasks"
          value={stats.total_tasks}
          icon="📊"
          color="text-blue-400"
          trend={5.2}
        />
        <StatCard
          label="Active Tasks"
          value={stats.active_tasks}
          icon="⚡"
          color="text-green-400"
          trend={2.1}
        />
        <StatCard
          label="Success Rate"
          value={`${stats.success_rate}%`}
          icon="🎯"
          color="text-purple-400"
          trend={1.8}
        />
        <StatCard
          label="Total Executions"
          value={stats.total_executions}
          icon="🚀"
          color="text-orange-400"
          trend={12.5}
        />
      </div>

      {/* Second Row Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <StatCard
          label="Cron Tasks"
          value={stats.cron_tasks}
          icon="⏰"
          color="text-yellow-400"
        />
        <StatCard
          label="One-Time Tasks"
          value={stats.one_time_tasks}
          icon="🎪"
          color="text-pink-400"
        />
        <StatCard
          label="Paused Tasks"
          value={stats.paused_tasks}
          icon="⏸️"
          color="text-red-400"
        />
      </div>

      {/* Performance Metrics & Recent Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Performance Analytics */}
        <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700/50">
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <span className="text-green-400">📊</span>
            Performance Analytics
          </h3>
          <div className="space-y-6">
            {/* Success Rate with Enhanced Progress */}
            <div className="bg-gray-700/30 rounded-xl p-4 border border-gray-600/30">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-gray-300 font-medium">Success Rate</span>
                </div>
                <span className="text-green-400 font-bold text-lg">{stats.success_rate}%</span>
              </div>
              <div className="relative">
                <div className="w-full bg-gray-600 rounded-full h-3 overflow-hidden">
                  <div 
                    className="h-3 bg-gradient-to-r from-green-500 to-emerald-400 rounded-full transition-all duration-1000 ease-out shadow-lg shadow-green-500/25"
                    style={{ width: `${stats.success_rate}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-2">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-green-400 text-sm">Excellent</span>
                <span className="text-gray-400 text-xs">{stats.success_count} successful executions</span>
              </div>
            </div>

            {/* Task Activity with Enhanced Progress */}
            <div className="bg-gray-700/30 rounded-xl p-4 border border-gray-600/30">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                  <span className="text-gray-300 font-medium">Task Activity</span>
                </div>
                <span className="text-blue-400 font-bold text-lg">
                  {Math.round((stats.active_tasks / stats.total_tasks) * 100)}%
                </span>
              </div>
              <div className="relative">
                <div className="w-full bg-gray-600 rounded-full h-3 overflow-hidden">
                  <div 
                    className="h-3 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-1000 ease-out shadow-lg shadow-blue-500/25"
                    style={{ width: `${(stats.active_tasks / stats.total_tasks) * 100}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-2">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-blue-400 text-sm">
                  {stats.active_tasks} of {stats.total_tasks} tasks active
                </span>
                <span className="text-gray-400 text-xs">{stats.paused_tasks} paused</span>
              </div>
            </div>

            {/* Additional Metrics Grid */}
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="bg-gray-700/20 rounded-lg p-3 text-center border border-gray-600/20 hover:border-gray-500/30 transition-colors">
                <div className="text-2xl font-bold text-white mb-1">{stats.cron_tasks}</div>
                <div className="text-gray-400 text-xs">Cron Tasks</div>
                <div className="text-yellow-400 text-xs mt-1">⏰ Scheduled</div>
              </div>
              <div className="bg-gray-700/20 rounded-lg p-3 text-center border border-gray-600/20 hover:border-gray-500/30 transition-colors">
                <div className="text-2xl font-bold text-white mb-1">{stats.one_time_tasks}</div>
                <div className="text-gray-400 text-xs">One-Time</div>
                <div className="text-pink-400 text-xs mt-1">🎪 Manual</div>
              </div>
            </div>

            {/* Performance Trend */}
            <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-xl p-4 border border-purple-500/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-300 text-sm font-medium">Performance Trend</span>
                <span className="text-green-400 text-sm flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                  +2.1%
                </span>
              </div>
              <div className="text-gray-400 text-xs">
                System performance improved over last week
              </div>
            </div>
          </div>
        </div>

        {/* Recent Execution Logs */}
        <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700/50">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-white flex items-center gap-2">
              <span className="text-purple-400">📝</span>
              Recent Execution Logs
            </h3>
            <button
              onClick={() => window.location.href = "/execution-history"}
              className="text-purple-400 hover:text-purple-300 text-sm font-medium transition-colors"
            >
              View All →
            </button>
          </div>

          {logsLoading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-500"></div>
            </div>
          ) : recentLogs.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-3">📋</div>
              <p className="text-gray-400 text-sm">No execution logs found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentLogs.map((log, index) => (
                <div key={log.id || index} className="bg-gray-700/30 rounded-lg p-4 border border-gray-600/30 hover:border-gray-500/50 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-medium text-sm truncate max-w-[120px]">
                        {log.task_name || log.task || "Unknown Task"}
                      </span>
                      {getStatusBadge(log.status)}
                    </div>
                    <span className="text-gray-400 text-xs">
                      {log.run_time ? new Date(log.run_time).toLocaleTimeString() : "N/A"}
                    </span>
                  </div>
                  <div className="text-gray-300 text-xs font-mono bg-gray-600/20 px-2 py-1 rounded border border-gray-500/30">
                    {formatLogMessage(log)}
                  </div>
                  {log.duration && (
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-gray-400 text-xs">
                        Attempt #{log.attempt || 1}
                      </span>
                      <span className="text-gray-400 text-xs">
                        {log.duration}s
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Runs Table */}
      <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700/50">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <span className="text-yellow-400">🕐</span>
            Upcoming Scheduled Runs
          </h3>
          <span className="text-gray-400 text-sm">
            {stats.upcoming_cron_runs.length} scheduled
          </span>
        </div>

        {stats.upcoming_cron_runs.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">⏰</div>
            <p className="text-gray-400 text-lg mb-2">No upcoming runs scheduled</p>
            <p className="text-gray-500">All tasks are completed or paused</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700/50">
                  <th className="text-left p-4 text-gray-400 font-semibold">Task Name</th>
                  <th className="text-left p-4 text-gray-400 font-semibold">Next Run</th>
                  <th className="text-left p-4 text-gray-400 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.upcoming_cron_runs.map((run, index) => (
                  <tr key={index} className="border-b border-gray-700/30 hover:bg-gray-700/30 transition-colors">
                    <td className="p-4 text-white font-medium">{run.task}</td>
                    <td className="p-4">
                      <div className="text-white">
                        {new Date(run.next_run).toLocaleString("en-GB", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400">
                        <span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>
                        Scheduled
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-gray-500 text-sm">
        Last updated: {new Date().toLocaleString()}
      </div>
    </div>
  );
}