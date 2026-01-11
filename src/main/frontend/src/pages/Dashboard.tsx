import React, { useState, useEffect } from 'react';
import { Grid, Paper, Typography, Box, Card, CardContent, CircularProgress, Alert, Chip, Button, Menu, MenuItem } from '@mui/material';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';
import { motion } from 'framer-motion';
import Layout from '../components/Layout';
import SchoolIcon from '@mui/icons-material/School';
import PeopleIcon from '@mui/icons-material/People';
import ClassIcon from '@mui/icons-material/Class';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import BookIcon from '@mui/icons-material/Book';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AssignmentIcon from '@mui/icons-material/Assignment';
import DownloadIcon from '@mui/icons-material/Download';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import GradeIcon from '@mui/icons-material/Grade';
import apiClient from '../api/client';
import { useNavigate } from 'react-router-dom';

interface ModulePerformance {
  moduleId: string;
  moduleNom: string;
  totalAssignments: number;
  totalSubmissions: number;
  gradedSubmissions: number;
  pendingSubmissions: number;
  averageGrade: number;
  completionRate: number;
}

interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  totalModules: number;
  totalFilieres: number;
  totalSchedules: number;
  totalEvaluations: number;
  totalAssignments: number;
  totalSubmissions: number;
  gradedSubmissions: number;
  pendingSubmissions: number;
  averageGrade: number;
  filiereStats: FiliereStats[];
  modulePerformance: ModulePerformance[];
  studentsByStatus: Record<string, number>;
  modulesByStatus: Record<string, number>;
  submissionsByStatus: Record<string, number>;
}

interface FiliereStats {
  filiereId: string;
  filiereNom: string;
  studentCount: number;
  moduleCount: number;
  teacherCount: number;
}

const StatCard = ({ title, value, icon, color }: any) => (
  <Card 
    component={motion.div}
    whileHover={{ y: -5 }}
    sx={{ 
      borderRadius: 4, 
      height: '100%',
      background: `linear-gradient(135deg, ${color[0]}, ${color[1]})`,
      color: 'white',
      boxShadow: `0 8px 32px 0 rgba(0,0,0,0.1)`
    }}
  >
    <CardContent sx={{ position: 'relative', overflow: 'hidden' }}>
      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ opacity: 0.8, fontWeight: 500 }}>{title}</Typography>
          <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.2)' }}>
            {icon}
          </Box>
        </Box>
        <Typography variant="h3" sx={{ fontWeight: 800 }}>{value}</Typography>
      </Box>
      <Box sx={{ 
        position: 'absolute', 
        right: -20, 
        bottom: -20, 
        opacity: 0.1, 
        transform: 'rotate(-15deg)'
      }}>
        {React.cloneElement(icon, { sx: { fontSize: 150 } })}
      </Box>
    </CardContent>
  </Card>
);

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

// Admin Dashboard Component
const AdminDashboard: React.FC<{ stats: DashboardStats }> = ({ stats }) => {
  const [exportMenuAnchor, setExportMenuAnchor] = useState<null | HTMLElement>(null);
  
  const formatNumber = (num: number | null | undefined): string => {
    if (num === null || num === undefined) return '0';
    return num.toLocaleString();
  };

  const handleExport = async (type: string) => {
    setExportMenuAnchor(null);
    try {
      const response = await fetch(`/api/v1/export/${type}/csv`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token') || ''}` }
      });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  const filiereChartData = Array.isArray(stats?.filiereStats) 
    ? stats.filiereStats.map(f => ({
        name: f.filiereNom && f.filiereNom.length > 10 ? f.filiereNom.substring(0, 10) + '...' : (f.filiereNom || 'Unknown'),
        students: f.studentCount || 0,
        modules: f.moduleCount || 0,
        teachers: f.teacherCount || 0,
      })) 
    : [];

  const statusChartData = stats?.studentsByStatus && typeof stats.studentsByStatus === 'object'
    ? Object.entries(stats.studentsByStatus).map(([status, count]) => ({
        name: status,
        count: count || 0,
      })) 
    : [];

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, color: '#0F3460' }}>
          Admin Overview
        </Typography>
        <Box>
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={(e) => setExportMenuAnchor(e.currentTarget)}
            sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
          >
            Export Data
          </Button>
          <Menu
            anchorEl={exportMenuAnchor}
            open={Boolean(exportMenuAnchor)}
            onClose={() => setExportMenuAnchor(null)}
          >
            <MenuItem onClick={() => handleExport('students')}>Export Students (CSV)</MenuItem>
            <MenuItem onClick={() => handleExport('teachers')}>Export Teachers (CSV)</MenuItem>
            <MenuItem onClick={() => handleExport('modules')}>Export Modules (CSV)</MenuItem>
            <MenuItem onClick={() => handleExport('grades')}>Export Grades (CSV)</MenuItem>
            <MenuItem onClick={() => handleExport('schedules')}>Export Schedules (CSV)</MenuItem>
          </Menu>
        </Box>
      </Box>
      
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Total Students" 
            value={formatNumber(stats?.totalStudents)} 
            icon={<PeopleIcon />} 
            color={['#0F3460', '#2a5298']} 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Total Teachers" 
            value={formatNumber(stats?.totalTeachers)} 
            icon={<SchoolIcon />} 
            color={['#00D4FF', '#0097b2']} 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Total Modules" 
            value={formatNumber(stats?.totalModules)} 
            icon={<ClassIcon />} 
            color={['#FFD700', '#c5a000']} 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Total Filières" 
            value={formatNumber(stats?.totalFilieres)} 
            icon={<BookIcon />} 
            color={['#00C853', '#009624']} 
          />
        </Grid>
      </Grid>

      {stats && Array.isArray(stats.filiereStats) && stats.filiereStats.length > 0 && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid rgba(0,0,0,0.05)' }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>Statistics by Filière</Typography>
              <Grid container spacing={2}>
                {stats.filiereStats.map((filiere) => (
                  <Grid item xs={12} sm={6} md={4} key={filiere.filiereId}>
                    <Card variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                      <Typography variant="h6" sx={{ mb: 1, fontWeight: 700, color: '#0F3460' }}>
                        {filiere.filiereNom}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        <Box>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>Students</Typography>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>{filiere.studentCount}</Typography>
                        </Box>
                        <Box>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>Modules</Typography>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>{filiere.moduleCount}</Typography>
                        </Box>
                        <Box>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>Teachers</Typography>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>{filiere.teacherCount}</Typography>
                        </Box>
                      </Box>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>
        </Grid>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 4, height: 450, border: '1px solid rgba(0,0,0,0.05)' }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>Students by Filière</Typography>
            {filiereChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="85%">
                <BarChart data={filiereChartData}>
                  <defs>
                    <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0F3460" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#0F3460" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="students" fill="url(#colorStudents)" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                <Typography color="text.secondary">No data available</Typography>
              </Box>
            )}
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 4, height: 450, border: '1px solid rgba(0,0,0,0.05)' }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>Students by Status</Typography>
            {statusChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="85%">
                <BarChart data={statusChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                  <XAxis type="number" axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={80} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="count" fill="#00D4FF" radius={[0, 6, 6, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                <Typography color="text.secondary">No data available</Typography>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Assignment & Performance Analytics Section */}
      <Typography variant="h5" sx={{ mt: 4, mb: 3, fontWeight: 700, color: '#0F3460' }}>
        📊 Performance Analytics
      </Typography>
      
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Total Assignments" 
            value={formatNumber(stats?.totalAssignments)} 
            icon={<AssignmentIcon />} 
            color={['#8B5CF6', '#7C3AED']} 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Total Submissions" 
            value={formatNumber(stats?.totalSubmissions)} 
            icon={<AssignmentIcon />} 
            color={['#F59E0B', '#D97706']} 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Graded" 
            value={formatNumber(stats?.gradedSubmissions)} 
            icon={<CheckCircleIcon />} 
            color={['#10B981', '#059669']} 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Pending" 
            value={formatNumber(stats?.pendingSubmissions)} 
            icon={<PendingIcon />} 
            color={['#EF4444', '#DC2626']} 
          />
        </Grid>
      </Grid>

      {/* Module Performance Table */}
      {stats?.modulePerformance && stats.modulePerformance.length > 0 && (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid rgba(0,0,0,0.05)', mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>
            📈 Module Performance Analytics
          </Typography>
          <Box sx={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc' }}>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', fontWeight: 600 }}>Module</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', fontWeight: 600 }}>Assignments</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', fontWeight: 600 }}>Submissions</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', fontWeight: 600 }}>Graded</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', fontWeight: 600 }}>Pending</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', fontWeight: 600 }}>Avg Grade</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', fontWeight: 600 }}>Completion</th>
                </tr>
              </thead>
              <tbody>
                {stats.modulePerformance.map((mod, index) => (
                  <tr key={mod.moduleId} style={{ backgroundColor: index % 2 === 0 ? 'white' : '#f8fafc' }}>
                    <td style={{ padding: '12px', borderBottom: '1px solid #e2e8f0' }}>
                      <Typography fontWeight={600}>{mod.moduleNom}</Typography>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #e2e8f0' }}>
                      <Chip label={mod.totalAssignments} size="small" color="primary" />
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #e2e8f0' }}>
                      <Chip label={mod.totalSubmissions} size="small" color="secondary" />
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #e2e8f0' }}>
                      <Chip label={mod.gradedSubmissions} size="small" color="success" />
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #e2e8f0' }}>
                      <Chip label={mod.pendingSubmissions} size="small" color="warning" />
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #e2e8f0' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                        <GradeIcon sx={{ color: '#F59E0B', fontSize: 18 }} />
                        <Typography fontWeight={600}>{mod.averageGrade.toFixed(1)}</Typography>
                      </Box>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #e2e8f0' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'center' }}>
                        <Box sx={{ 
                          width: 60, 
                          height: 8, 
                          bgcolor: '#e2e8f0', 
                          borderRadius: 4,
                          overflow: 'hidden'
                        }}>
                          <Box sx={{ 
                            width: `${mod.completionRate}%`, 
                            height: '100%', 
                            bgcolor: mod.completionRate >= 70 ? '#10B981' : mod.completionRate >= 40 ? '#F59E0B' : '#EF4444',
                            borderRadius: 4
                          }} />
                        </Box>
                        <Typography variant="caption" fontWeight={600}>{mod.completionRate.toFixed(0)}%</Typography>
                      </Box>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
        </Paper>
      )}

      {/* Submissions by Status Chart */}
      {stats?.submissionsByStatus && Object.keys(stats.submissionsByStatus).length > 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, height: 350, border: '1px solid rgba(0,0,0,0.05)' }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>Submissions by Status</Typography>
              <ResponsiveContainer width="100%" height="85%">
                <PieChart>
                  <Pie
                    data={Object.entries(stats.submissionsByStatus).map(([status, count]) => ({ name: status, value: count }))}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {Object.entries(stats.submissionsByStatus).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, height: 350, border: '1px solid rgba(0,0,0,0.05)' }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>Overall Statistics</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ p: 2, bgcolor: '#EDE9FE', borderRadius: 2 }}>
                    <GradeIcon sx={{ color: '#8B5CF6', fontSize: 28 }} />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Average Grade</Typography>
                    <Typography variant="h4" fontWeight={700}>{stats.averageGrade?.toFixed(1) || '0.0'}</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ p: 2, bgcolor: '#D1FAE5', borderRadius: 2 }}>
                    <CheckCircleIcon sx={{ color: '#10B981', fontSize: 28 }} />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Grading Completion Rate</Typography>
                    <Typography variant="h4" fontWeight={700}>
                      {stats.totalSubmissions > 0 
                        ? ((stats.gradedSubmissions / stats.totalSubmissions) * 100).toFixed(1) 
                        : '0.0'}%
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ p: 2, bgcolor: '#FEE2E2', borderRadius: 2 }}>
                    <PendingIcon sx={{ color: '#EF4444', fontSize: 28 }} />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Pending Review</Typography>
                    <Typography variant="h4" fontWeight={700}>{formatNumber(stats.pendingSubmissions)}</Typography>
                  </Box>
                </Box>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}
    </>
  );
};

// Student Dashboard Component
const StudentDashboard: React.FC = () => {
  const [portalData, setPortalData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const studentId = localStorage.getItem('studentId');

  useEffect(() => {
    if (!studentId) {
      setError('Student ID not found');
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get(`/portal/student/${studentId}`);
        if (response.data.success) {
          setPortalData(response.data.data);
        }
      } catch (err: any) {
        console.error('Error fetching student portal data:', err);
        setError(err.response?.data?.message || 'Failed to load student data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [studentId]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  const student = portalData?.student;
  const modules = portalData?.modules || [];
  const schedules = portalData?.schedules || [];
  const evaluations = portalData?.evaluations || [];

  return (
    <>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 800, color: '#0F3460' }}>
        My Dashboard
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="My Courses" 
            value={modules.length.toString()} 
            icon={<ClassIcon />} 
            color={['#0F3460', '#2a5298']} 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Schedule Sessions" 
            value={schedules.length.toString()} 
            icon={<CalendarTodayIcon />} 
            color={['#00D4FF', '#0097b2']} 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Evaluations" 
            value={evaluations.length.toString()} 
            icon={<AssignmentIcon />} 
            color={['#FFD700', '#c5a000']} 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Year Level" 
            value={`Year ${student?.niveau || 'N/A'}`} 
            icon={<BookIcon />} 
            color={['#00C853', '#009624']} 
          />
        </Grid>
      </Grid>

      {student && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid rgba(0,0,0,0.05)' }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>My Information</Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Chip label={`Name: ${student.prenom} ${student.nom}`} color="primary" />
                <Chip label={`Filière: ${student.filiere?.nom || 'N/A'}`} color="secondary" />
                <Chip label={`Group: ${student.groupe || 'N/A'}`} color="default" />
                <Chip label={`Year: ${student.niveau || 'N/A'}`} color="info" />
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}

      {modules.length > 0 && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid rgba(0,0,0,0.05)' }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>My Courses</Typography>
              <Grid container spacing={2}>
                {modules.slice(0, 6).map((moduleData: any) => (
                  <Grid item xs={12} sm={6} md={4} key={moduleData.module?.id}>
                    <Card variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                      <Typography variant="h6" sx={{ mb: 1, fontWeight: 700, color: '#0F3460' }}>
                        {moduleData.module?.nom}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Teacher: {moduleData.teacher?.prenom} {moduleData.teacher?.nom}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Resources: {moduleData.resources?.length || 0}
                      </Typography>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>
        </Grid>
      )}
    </>
  );
};

// Teacher Dashboard Component
const TeacherDashboard: React.FC = () => {
  const [portalData, setPortalData] = useState<any>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const teacherId = localStorage.getItem('teacherId');

  useEffect(() => {
    if (!teacherId) {
      setError('Teacher ID not found');
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const [portalRes, assignmentsRes] = await Promise.all([
          apiClient.get(`/portal/teacher/${teacherId}`),
          apiClient.get(`/assignments/teacher/${teacherId}`)
        ]);
        
        if (portalRes.data.success) {
          setPortalData(portalRes.data.data);
        }
        
        const assignmentsList = assignmentsRes.data?.data || assignmentsRes.data || [];
        setAssignments(Array.isArray(assignmentsList) ? assignmentsList : []);
        
        // Fetch submissions for all assignments
        const allSubmissions: any[] = [];
        for (const assignment of assignmentsList) {
          try {
            const subsRes = await apiClient.get(`/assignments/submissions/assignment/${assignment.id}`);
            const subs = subsRes.data?.data || subsRes.data || [];
            allSubmissions.push(...(Array.isArray(subs) ? subs : []));
          } catch (e) {
            // Ignore errors for individual assignment submissions
          }
        }
        setSubmissions(allSubmissions);
      } catch (err: any) {
        console.error('Error fetching teacher portal data:', err);
        setError(err.response?.data?.message || 'Failed to load teacher data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [teacherId]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  const teacher = portalData?.teacher;
  const modules = portalData?.teachingModules || [];
  const schedules = portalData?.schedules || [];

  // Count unique students across all modules
  const totalStudents = new Set(
    modules.flatMap((m: any) => m.students?.map((s: any) => s.id) || [])
  ).size;

  return (
    <>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 800, color: '#0F3460' }}>
        My Dashboard
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Teaching Modules" 
            value={modules.length.toString()} 
            icon={<ClassIcon />} 
            color={['#0F3460', '#2a5298']} 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Schedule Sessions" 
            value={schedules.length.toString()} 
            icon={<CalendarTodayIcon />} 
            color={['#00D4FF', '#0097b2']} 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Total Students" 
            value={totalStudents.toString()} 
            icon={<PeopleIcon />} 
            color={['#FFD700', '#c5a000']} 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Specialty" 
            value={teacher?.specialite?.substring(0, 10) || 'N/A'} 
            icon={<SchoolIcon />} 
            color={['#00C853', '#009624']} 
          />
        </Grid>
      </Grid>

      {teacher && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid rgba(0,0,0,0.05)' }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>My Information</Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Chip label={`Name: ${teacher.prenom} ${teacher.nom}`} color="primary" />
                <Chip label={`Email: ${teacher.email}`} color="secondary" />
                <Chip label={`Specialty: ${teacher.specialite || 'N/A'}`} color="default" />
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}

      {modules.length > 0 && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid rgba(0,0,0,0.05)' }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>My Teaching Modules</Typography>
              <Grid container spacing={2}>
                {modules.slice(0, 6).map((moduleData: any) => (
                  <Grid item xs={12} sm={6} md={4} key={moduleData.module?.id}>
                    <Card variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                      <Typography variant="h6" sx={{ mb: 1, fontWeight: 700, color: '#0F3460' }}>
                        {moduleData.module?.nom}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Filière: {moduleData.module?.filiere?.nom || 'N/A'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Students: {moduleData.students?.length || 0} | Resources: {moduleData.resources?.length || 0}
                      </Typography>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* Teacher Performance Analytics */}
      <Typography variant="h5" sx={{ mt: 4, mb: 3, fontWeight: 700, color: '#0F3460' }}>
        📊 My Assignment Analytics
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="My Assignments" 
            value={assignments.length.toString()} 
            icon={<AssignmentIcon />} 
            color={['#8B5CF6', '#7C3AED']} 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Total Submissions" 
            value={submissions.length.toString()} 
            icon={<AssignmentIcon />} 
            color={['#F59E0B', '#D97706']} 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Graded" 
            value={submissions.filter((s: any) => s.status === 'GRADED').length.toString()} 
            icon={<CheckCircleIcon />} 
            color={['#10B981', '#059669']} 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Pending Review" 
            value={submissions.filter((s: any) => s.status === 'SUBMITTED').length.toString()} 
            icon={<PendingIcon />} 
            color={['#EF4444', '#DC2626']} 
          />
        </Grid>
      </Grid>

      {/* Assignment Performance by Module */}
      {assignments.length > 0 && (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid rgba(0,0,0,0.05)', mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>
            📈 Assignment Performance by Module
          </Typography>
          <Box sx={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc' }}>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', fontWeight: 600 }}>Assignment</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', fontWeight: 600 }}>Module</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', fontWeight: 600 }}>Submissions</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', fontWeight: 600 }}>Graded</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', fontWeight: 600 }}>Avg Grade</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', fontWeight: 600 }}>Due Date</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((assignment: any, index: number) => {
                  const assignmentSubs = submissions.filter((s: any) => s.assignment?.id === assignment.id);
                  const gradedSubs = assignmentSubs.filter((s: any) => s.status === 'GRADED');
                  const avgGrade = gradedSubs.length > 0 
                    ? gradedSubs.reduce((sum: number, s: any) => sum + (s.grade || 0), 0) / gradedSubs.length 
                    : 0;
                  
                  return (
                    <tr key={assignment.id} style={{ backgroundColor: index % 2 === 0 ? 'white' : '#f8fafc' }}>
                      <td style={{ padding: '12px', borderBottom: '1px solid #e2e8f0' }}>
                        <Typography fontWeight={600}>{assignment.title}</Typography>
                      </td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #e2e8f0' }}>
                        <Chip label={assignment.module?.nom || 'N/A'} size="small" color="primary" variant="outlined" />
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #e2e8f0' }}>
                        <Chip label={assignmentSubs.length} size="small" color="secondary" />
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #e2e8f0' }}>
                        <Chip label={gradedSubs.length} size="small" color="success" />
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #e2e8f0' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                          <GradeIcon sx={{ color: '#F59E0B', fontSize: 18 }} />
                          <Typography fontWeight={600}>{avgGrade.toFixed(1)}/{assignment.maxPoints || 100}</Typography>
                        </Box>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #e2e8f0' }}>
                        <Typography variant="body2" color="text.secondary">
                          {assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString() : 'N/A'}
                        </Typography>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Box>
        </Paper>
      )}

      {/* Quick Stats */}
      {submissions.length > 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, height: 300, border: '1px solid rgba(0,0,0,0.05)' }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>Submission Status Distribution</Typography>
              <ResponsiveContainer width="100%" height="85%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Graded', value: submissions.filter((s: any) => s.status === 'GRADED').length },
                      { name: 'Submitted', value: submissions.filter((s: any) => s.status === 'SUBMITTED').length },
                      { name: 'Late', value: submissions.filter((s: any) => s.status === 'LATE').length },
                      { name: 'Returned', value: submissions.filter((s: any) => s.status === 'RETURNED').length },
                    ].filter(d => d.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {COLORS.map((color, index) => (
                      <Cell key={`cell-${index}`} fill={color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, height: 300, border: '1px solid rgba(0,0,0,0.05)' }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>Quick Stats</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ p: 1.5, bgcolor: '#EDE9FE', borderRadius: 2 }}>
                    <GradeIcon sx={{ color: '#8B5CF6', fontSize: 24 }} />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Average Grade (All)</Typography>
                    <Typography variant="h5" fontWeight={700}>
                      {submissions.filter((s: any) => s.grade).length > 0
                        ? (submissions.filter((s: any) => s.grade).reduce((sum: number, s: any) => sum + s.grade, 0) / 
                           submissions.filter((s: any) => s.grade).length).toFixed(1)
                        : '0.0'}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ p: 1.5, bgcolor: '#D1FAE5', borderRadius: 2 }}>
                    <CheckCircleIcon sx={{ color: '#10B981', fontSize: 24 }} />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Grading Progress</Typography>
                    <Typography variant="h5" fontWeight={700}>
                      {submissions.length > 0 
                        ? ((submissions.filter((s: any) => s.status === 'GRADED').length / submissions.length) * 100).toFixed(0) 
                        : '0'}%
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ p: 1.5, bgcolor: '#FEE2E2', borderRadius: 2 }}>
                    <PendingIcon sx={{ color: '#EF4444', fontSize: 24 }} />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Need Grading</Typography>
                    <Typography variant="h5" fontWeight={700}>
                      {submissions.filter((s: any) => s.status === 'SUBMITTED').length}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}
    </>
  );
};

// Main Dashboard Component
const Dashboard: React.FC = () => {
  const [role, setRole] = useState<string | null>(null);
  const [adminStats, setAdminStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check both 'role' and 'userRole' for backwards compatibility
    const storedRole = localStorage.getItem('role') || localStorage.getItem('userRole');
    const token = localStorage.getItem('token');
    const userRole = storedRole?.trim().toUpperCase() || null;
    console.log('Dashboard Debug:', {
      storedRole,
      userRole,
      token: token ? 'exists' : 'missing',
      allKeys: Object.keys(localStorage),
    });
    setRole(userRole);

    if (userRole === 'ADMIN') {
      const fetchStats = async () => {
        try {
          setLoading(true);
          const response = await apiClient.get('/dashboard/stats');
          if (response.data.success) {
            setAdminStats(response.data.data);
          } else {
            setError('Failed to load dashboard statistics');
          }
        } catch (err: any) {
          console.error('Error fetching dashboard stats:', err);
          setError(err.response?.data?.message || 'Failed to load dashboard statistics');
        } finally {
          setLoading(false);
        }
      };
      fetchStats();
    } else {
      setLoading(false);
    }
  }, []);

  if (loading && role === 'ADMIN') {
    return (
      <Layout>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <CircularProgress />
        </Box>
      </Layout>
    );
  }

  if (error && role === 'ADMIN') {
    return (
      <Layout>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      </Layout>
    );
  }

  return (
    <Layout>
      <Box sx={{ flexGrow: 1 }}>
        {role === 'ADMIN' && adminStats && <AdminDashboard stats={adminStats} />}
        {role === 'ETUDIANT' && <StudentDashboard />}
        {role === 'ENSEIGNANT' && <TeacherDashboard />}
        {!role && (
          <Alert severity="warning">
            Please log in to view your dashboard.
            <br />
            <small>Debug: role from localStorage = "{localStorage.getItem('role')}", userRole = "{localStorage.getItem('userRole')}", token = {localStorage.getItem('token') ? 'exists' : 'missing'}</small>
          </Alert>
        )}
      </Box>
    </Layout>
  );
};

export default Dashboard;
