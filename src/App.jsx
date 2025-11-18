import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import TaskList from "./components/TaskList";
import ExecutionHistory from "./components/ExecutionHistory";
import Dashboard from "./components/Dashboard";

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Main page (Your current UI) */}
        <Route path="/" element={<TaskList />} />

        {/* New pages */}
        <Route path="/execution-history" element={<ExecutionHistory />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </Router>
  );
}
