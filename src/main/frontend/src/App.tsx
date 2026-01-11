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
import StudentPortal from './pages/StudentPortal';
import TeacherPortal from './pages/TeacherPortal';
import FiliereManagement from './pages/FiliereManagement';
import AssignmentManagement from './pages/AssignmentManagement';
import RoomManagement from './pages/RoomManagement';
import FeedbackPage from './pages/FeedbackPage';
import AffectationManagement from './pages/AffectationManagement';

const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/filieres" element={<FiliereManagement />} />
      <Route path="/students" element={<StudentManagement />} />
      <Route path="/teachers" element={<TeacherManagement />} />
      <Route path="/modules" element={<ModuleManagement />} />
      <Route path="/assignments" element={<AssignmentManagement />} />
      <Route path="/schedule" element={<ScheduleManagement />} />
      <Route path="/rooms" element={<RoomManagement />} />
      <Route path="/affectations" element={<AffectationManagement />} />
      <Route path="/evaluations" element={<EvaluationPage />} />
      <Route path="/feedback" element={<FeedbackPage />} />
      <Route path="/student-portal" element={<StudentPortal />} />
      <Route path="/teacher-portal" element={<TeacherPortal />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default App;
