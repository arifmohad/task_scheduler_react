import React, { useEffect, useState } from "react";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    task_type: "cron",
    cron: "",
    schedule_time: "",
    command: "",
    active: true,
  });

  // 🔹 Fetch Task List
  const fetchTasks = async (isBackgroundUpdate = false) => {
    try {
      // Only show loading for initial load, not background updates
      if (!isBackgroundUpdate) {
        setLoading(true);
      } else {
        setIsUpdating(true); // Show subtle update indicator for background updates
      }
      
      const response = await fetch("http://127.0.0.1:8000/api/tasks/", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Server Error:", errorText);
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const data = await response.json();
      // Map paused status to active status for frontend
      const tasksWithActiveStatus = (data.results || data).map(task => ({
        ...task,
        active: !task.paused // Convert paused to active
      }));
      setTasks(tasksWithActiveStatus);
      setError("");
    } catch (err) {
      console.error("Fetch Error:", err.message);
      setError(`Error: ${err.message}`);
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
    fetchTasks(false); // First call - show loading

    const interval = setInterval(() => {
      fetchTasks(true); // Background updates - no loading
    }, 5000); // Live update every 5 seconds

    return () => clearInterval(interval); // Cleanup
  }, []);

  // 🔹 API - Add/Update Task
  const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const url = editingTask 
      ? `http://127.0.0.1:8000/api/tasks/${editingTask.id}/`
      : "http://127.0.0.1:8000/api/tasks/";

    const method = editingTask ? "PUT" : "POST";

    const submitData = {
      name: formData.name,
      task_type: formData.task_type,
      cron: formData.task_type === "cron" ? formData.cron : null,
      schedule_time: formData.task_type === "one_time" ? formData.schedule_time : null,
      command: formData.command || "",
      paused: !formData.active,
    };

    console.log("Submitting:", submitData); // 🔍 Debug

    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(submitData),
    });

    if (response.ok) {
      setShowModal(false);
      setEditingTask(null);
      fetchTasks();
    } else {
      const error = await response.json();
      console.error("Save Error:", error);
      alert(`Failed to save: ${JSON.stringify(error)}`);
    }
  } catch (err) {
    alert("Error while saving task");
  }
};


  // 🔹 API - Delete Task
  const handleDelete = async (taskId) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/tasks/${taskId}/`, {
          method: "DELETE",
        });

        if (response.ok) {
          fetchTasks();
        } else {
          alert("Failed to delete task");
        }
      } catch (err) {
        alert("Error deleting task");
      }
    }
  };

  // 🔹 API - Pause Task
  const handlePause = async (taskId) => {
    try {
      console.log("Pausing task:", taskId);
      const response = await fetch(`http://127.0.0.1:8000/api/pause-task/${taskId}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (response.ok) {
        console.log("Task paused successfully");
        fetchTasks();
      } else {
        const errorText = await response.text();
        console.error("Pause Error Response:", errorText);
        alert("Failed to pause task");
      }
    } catch (err) {
      console.error("Pause Error:", err);
      alert("Error pausing task");
    }
  };

  // 🔹 API - Resume Task
  const handleResume = async (taskId) => {
    try {
      console.log("Resuming task:", taskId);
      const response = await fetch(`http://127.0.0.1:8000/api/resume-task/${taskId}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (response.ok) {
        console.log("Task resumed successfully");
        fetchTasks();
      } else {
        const errorText = await response.text();
        console.error("Resume Error Response:", errorText);
        alert("Failed to resume task");
      }
    } catch (err) {
      console.error("Resume Error:", err);
      alert("Error resuming task");
    }
  };

  // 🔹 Edit Task
  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData({
      name: task.name,
      task_type: task.task_type,
      cron: task.cron || "",
      schedule_time: task.schedule_time || "",
      command: task.command || "",
      active: task.active, // This is already mapped from paused in fetchTasks
    });
    setShowModal(true);
  };

  // 🔹 Reset Form
  const resetForm = () => {
    setEditingTask(null);
    setFormData({
      name: "",
      task_type: "cron",
      cron: "",
      schedule_time: "",
      command: "",
      active: true,
    });
  };

  // Calculate stats from tasks data
  const stats = {
    total_tasks: tasks.length,
    active_tasks: tasks.filter(task => task.active).length,
    cron_tasks: tasks.filter(task => task.task_type === 'cron').length,
    one_time_tasks: tasks.filter(task => task.task_type === 'one_time').length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 w-screen overflow-x-hidden">
      {/* Header - Full Width */}
      <div className="bg-white border-b border-gray-200 w-screen px-8 py-6">
  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full">
    
    {/* Left Side Title */}
    <div>
      <h1 className="text-3xl font-bold text-gray-900">Task Scheduler</h1>
      <p className="text-gray-600 mt-1">Manage your automated tasks</p>
    </div>

    {/* Right Side Buttons */}
    <div className="flex gap-3 mt-4 sm:mt-0">
      <button
        onClick={() => window.location.href = "/execution-history"}
        className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition-all font-medium"
      >
        🔍 Execution Logs
      </button>

      <button
        onClick={() => window.location.href = "/dashboard"}
        className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-all font-medium"
      >
        📊 Dashboard
      </button>

      <button
        onClick={() => {
          resetForm();
          setShowModal(true);
        }}
        className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center gap-2 font-semibold"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add Task
      </button>
    </div>
  </div>
</div>


      {/* Main Content - Full Width */}
      <div className="w-screen px-8 py-8">
        {/* Stats Cards - Full Width Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 w-full">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Tasks</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total_tasks}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-xl">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
            </div>
          </div>

          {/* <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Tasks</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.active_tasks}</p>
              </div>
              <div className="p-3 bg-green-50 rounded-xl">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div> */}

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Cron Tasks</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.cron_tasks}</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-xl">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">One Time</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.one_time_tasks}</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-xl">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6 w-full">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Task Grid - Full Width */}
        {loading ? (
          <div className="flex justify-center items-center py-20 w-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden w-full">
            <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white w-full">
              <div className="flex justify-between items-center w-full">
                <h2 className="text-xl font-semibold text-gray-900">All Tasks</h2>
                <span className="text-sm text-gray-500 bg-white px-3 py-1 rounded-full border">
                  {tasks.length} tasks
                </span>
              </div>
            </div>
            
            {tasks.length === 0 ? (
              <div className="text-center py-20 w-full">
                <svg className="w-24 h-24 text-gray-300 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <p className="text-gray-500 text-xl mb-3">No tasks available</p>
                <p className="text-gray-400 mb-8">Create your first scheduled task to get started with automation</p>
                <button
                  onClick={() => {
                    resetForm();
                    setShowModal(true);
                  }}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-4 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-semibold text-lg shadow-lg hover:shadow-xl"
                >
                  Create Your First Task
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 p-8 w-full">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition-all duration-200 hover:border-blue-200 hover:translate-y-[-2px] group w-full"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-bold text-gray-900 text-base truncate flex-1 mr-2 group-hover:text-blue-600 transition-colors">
                        {task.name}
                      </h3>
                      <span
  className={`px-2 py-1 text-xs font-semibold rounded-full flex-shrink-0 ${
    task.paused 
      ? "bg-red-100 text-red-700 border border-red-200" 
      : "bg-green-100 text-green-700 border border-green-200"
  }`}
>
  {task.paused ? "Paused" : "Active"}
</span>

                    </div>

                    <div className="space-y-3 mb-4">
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        <span className="font-medium">Type:</span>
                        <span className="capitalize text-gray-800 font-semibold">{task.task_type.replace('_', ' ')}</span>
                      </div>

                      {task.task_type === "cron" && task.cron && (
                        <div className="text-xs text-gray-600">
                          <div className="flex items-center gap-2 mb-1">
                            <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="font-medium">Cron:</span>
                          </div>
                          <code className="bg-gray-100 px-2 py-1 rounded text-xs font-mono block truncate border w-full">
                            {task.cron}
                          </code>
                        </div>
                      )}

                      {task.task_type === "one_time" && task.schedule_time && (
  <div className="flex items-center gap-2 text-xs text-gray-600">
    <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
    <span className="font-medium">Schedule:</span>
    <span className="truncate text-gray-800 text-xs">
      {new Date(task.schedule_time).toLocaleString()}
    </span>
  </div>
)}


                      {task.command && (
                        <div className="text-xs text-gray-600">
                          <div className="flex items-center gap-2 mb-1">
                            <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                            </svg>
                            <span className="font-medium">Command:</span>
                          </div>
                          <div className="bg-gray-100 p-2 rounded text-xs font-mono break-all max-h-16 overflow-y-auto border text-gray-800 w-full">
                            {task.command}
                          </div>
                        </div>
                      )}

                      {task.status && (
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span className="font-medium">Status:</span>
                          <span className="capitalize text-gray-800 font-semibold">{task.status}</span>
                        </div>
                      )}
                      {task.last_run && (
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span className="font-medium">Last run:</span>
                          <span className="capitalize text-gray-800 font-semibold">{task.last_run}</span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    {/* Action Buttons */}
<div className="flex justify-between items-center pt-3 border-t border-gray-100">
  {task.active ? (
    <button
      onClick={() => handlePause(task.id)}
      className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium transition-all bg-orange-100 text-orange-700 hover:bg-orange-200"
    >
      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      Pause
    </button>
  ) : (
    <button
      onClick={() => handleResume(task.id)}
      className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium transition-all bg-green-100 text-green-700 hover:bg-green-200"
    >
      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      Resume
    </button>
  )}

  <div className="flex gap-2">
    <button
      onClick={() => handleEdit(task)}
      className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
      title="Edit"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    </button>
    
    <button
      onClick={() => handleDelete(task.id)}
      className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
      title="Delete"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
    </button>
  </div>
</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl animate-in fade-in duration-200">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                {editingTask ? 'Edit Task' : 'Add New Task'}
              </h2>
              <p className="text-gray-600 text-sm mt-1">
                {editingTask ? 'Update your scheduled task' : 'Create a new scheduled task'}
              </p>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Task Name
                </label>
                <input
                  type="text"
                  placeholder="Enter task name"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Task Type
                </label>
                <select
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  value={formData.task_type}
                  onChange={(e) => setFormData({ ...formData, task_type: e.target.value })}
                >
                  <option value="cron">Cron Based</option>
                  <option value="one_time">One Time</option>
                </select>
              </div>

              {formData.task_type === "cron" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cron Expression
                  </label>
                  <input
                    type="text"
                    placeholder="* * * * *"
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-mono"
                    value={formData.cron}
                    onChange={(e) => setFormData({ ...formData, cron: e.target.value })}
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">Use standard cron format (minute hour day month day-of-week)</p>
                </div>
              )}

              {formData.task_type === "one_time" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Schedule Time
                  </label>
                  <input
                    type="datetime-local"
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    value={formData.schedule_time}
                    onChange={(e) =>
                      setFormData({ ...formData, schedule_time: e.target.value })
                    }
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-grey-700 mb-2">
                  Command
                </label>
                <input
                  type="text"
                  placeholder="any description"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-mono"
                  value={formData.command}
                  onChange={(e) =>
                    setFormData({ ...formData, command: e.target.value })
                  }
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="active"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="active" className="text-sm text-gray-700">
                  Active
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingTask(null);
                    resetForm();
                  }}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium shadow-sm"
                >
                  {editingTask ? 'Update Task' : 'Save Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}