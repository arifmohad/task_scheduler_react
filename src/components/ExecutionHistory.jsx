import React, { useEffect, useState } from "react";

export default function ExecutionHistory() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [filters, setFilters] = useState({
    status: "",
    search: "",
    dateRange: ""
  });

  const fetchExecutionHistory = async (isBackgroundUpdate = false) => {
    try {
      // Only show loading for initial load, not background updates
      if (!isBackgroundUpdate) {
        setLoading(true);
      } else {
        setIsUpdating(true); // Show subtle update indicator for background updates
      }
      
      const response = await fetch("http://127.0.0.1:8000/api/execution-history/");
      const data = await response.json();
      setLogs(data.results || data);
    } catch (error) {
      console.error("Failed to fetch execution history:", error);
    } finally {
      if (!isBackgroundUpdate) {
        setLoading(false);
      } else {
        // Hide update indicator after a short delay
        setTimeout(() => setIsUpdating(false), 500);
      }
    }
  };

  useEffect(() => {
    fetchExecutionHistory(false); // First call - show loading

    const interval = setInterval(() => {
      fetchExecutionHistory(true); // Background updates - no loading
    }, 5000); // Live update every 5 seconds

    return () => clearInterval(interval); // Cleanup
  }, []);

  const getStatusBadge = (status) => {
    const statusConfig = {
      success: { color: "bg-green-500/20 text-green-400 border-green-500/30", icon: "✅" },
      failed: { color: "bg-red-500/20 text-red-400 border-red-500/30", icon: "❌" },
      running: { color: "bg-blue-500/20 text-blue-400 border-blue-500/30", icon: "🔄" },
      pending: { color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30", icon: "⏳" },
      retry: { color: "bg-orange-500/20 text-orange-400 border-orange-500/30", icon: "🔄" }
    };
    
    const config = statusConfig[status] || { color: "bg-gray-500/20 text-gray-400 border-gray-500/30", icon: "❓" };
    
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${config.color}`}>
        <span className="mr-1.5">{config.icon}</span>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getDurationColor = (duration) => {
    if (duration < 5) return "text-green-400";
    if (duration < 15) return "text-yellow-400";
    return "text-red-400";
  };

  const filteredLogs = logs.filter(log => {
    const matchesStatus = !filters.status || log.status === filters.status;
    const matchesSearch = !filters.search || 
      log.task?.toLowerCase().includes(filters.search.toLowerCase()) ||
      log.log?.toLowerCase().includes(filters.search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const statusStats = {
    success: filteredLogs.filter(log => log.status === 'success').length,
    failed: filteredLogs.filter(log => log.status === 'failed').length,
    running: filteredLogs.filter(log => log.status === 'running').length,
    retry: filteredLogs.filter(log => log.status === 'retry').length,
    total: filteredLogs.length
  };

  if (loading) {
    return (
      <div className="min-h-screen w-screen bg-gradient-to-br from-gray-900 to-gray-800 flex justify-center items-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-500 mb-4"></div>
          <p className="text-gray-300 text-lg">Loading Execution History...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-screen bg-gradient-to-br from-gray-900 to-gray-800 p-6">
      {/* Header Section with Update Indicator */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent mb-2">
              Execution History
            </h1>
            {isUpdating && (
              <div className="flex items-center gap-2 text-green-400 text-sm">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Updating...</span>
              </div>
            )}
          </div>
          <p className="text-gray-400">Monitor and analyze task execution patterns</p>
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

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium mb-2">Total Executions</p>
              <p className="text-3xl font-bold text-white">{statusStats.total}</p>
            </div>
            <div className="p-3 rounded-xl bg-purple-500/10">
              <span className="text-2xl">📊</span>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium mb-2">Successful</p>
              <p className="text-3xl font-bold text-white">{statusStats.success}</p>
            </div>
            <div className="p-3 rounded-xl bg-green-500/10">
              <span className="text-2xl">✅</span>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium mb-2">Failed</p>
              <p className="text-3xl font-bold text-white">{statusStats.failed}</p>
            </div>
            <div className="p-3 rounded-xl bg-red-500/10">
              <span className="text-2xl">❌</span>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium mb-2">Success Rate</p>
              <p className="text-3xl font-bold text-white">
                {statusStats.total > 0 ? Math.round((statusStats.success / statusStats.total) * 100) : 0}%
              </p>
            </div>
            <div className="p-3 rounded-xl bg-blue-500/10">
              <span className="text-2xl">🎯</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700/50 mb-8">
        <div className="flex flex-col lg:flex-row gap-4 items-end">
          <div className="w-full lg:w-48">
            <label className="block text-gray-400 text-sm font-medium mb-2">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({...filters, status: e.target.value})}
              className="w-full bg-gray-700/50 border border-gray-600/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50 transition-colors"
            >
              <option value="">All Status</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
              <option value="retry">Retry</option>
            </select>
          </div>

          <button
            onClick={() => setFilters({ status: "", search: "", dateRange: "" })}
            className="bg-gray-700/50 hover:bg-gray-600/50 text-white px-6 py-3 rounded-xl border border-gray-600/50 hover:border-gray-500/50 transition-all duration-200"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl border border-gray-700/50 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-700/50">
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <span className="text-purple-400">📋</span>
            Execution Logs ({filteredLogs.length} records)
          </h3>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-gray-400 text-lg mb-2">No execution logs found</p>
            <p className="text-gray-500">Try adjusting your filters or check back later</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700/50">
                  <th className="text-left p-6 text-gray-400 font-semibold text-sm uppercase tracking-wider">Task</th>
                  <th className="text-left p-6 text-gray-400 font-semibold text-sm uppercase tracking-wider">Status</th>
                  <th className="text-left p-6 text-gray-400 font-semibold text-sm uppercase tracking-wider">Attempt</th>
                  <th className="text-left p-6 text-gray-400 font-semibold text-sm uppercase tracking-wider">Run Time</th>
                  <th className="text-left p-6 text-gray-400 font-semibold text-sm uppercase tracking-wider">Log Output</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="border-b border-gray-700/30 hover:bg-gray-700/30 transition-colors group">
                    <td className="p-6">
                      <div className="text-white font-medium group-hover:text-purple-300 transition-colors">
                        {log.task || "Unknown Task"}
                      </div>
                    </td>
                    <td className="p-6">
                      {getStatusBadge(log.status)}
                    </td>
                    <td className="p-6">
                      <span className="text-white font-mono bg-gray-700/50 px-2 py-1 rounded text-sm">
                        #{log.attempt || 1}
                      </span>
                    </td>
                    <td className="p-6">
                      <div className="text-white">{new Date(log.run_time).toLocaleDateString()}</div>
                      <div className="text-gray-400 text-sm">{new Date(log.run_time).toLocaleTimeString()}</div>
                    </td>
                    <td className="p-6">
                      <div className="max-w-xs">
                        <div className="text-gray-300 text-sm font-mono bg-gray-700/30 px-3 py-2 rounded-lg border border-gray-600/50 overflow-hidden">
                          {log.log || "No log output"}
                        </div>
                      </div>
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
        Showing {filteredLogs.length} of {logs.length} execution records
        {isUpdating && (
          <span className="text-green-400 ml-2">• Live updating</span>
        )}
      </div>
    </div>
  );
}