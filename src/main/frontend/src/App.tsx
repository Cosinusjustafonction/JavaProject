import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import StudentManagement from './pages/StudentManagement';
import TeacherManagement from './pages/TeacherManagement';
import ModuleManagement from './pages/ModuleManagement';
import ScheduleManagement from './pages/ScheduleManagement';
import EvaluationPage from './pages/EvaluationPage';

const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/students" element={<StudentManagement />} />
      <Route path="/teachers" element={<TeacherManagement />} />
      <Route path="/modules" element={<ModuleManagement />} />
      <Route path="/schedule" element={<ScheduleManagement />} />
      <Route path="/evaluations" element={<EvaluationPage />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default App;
