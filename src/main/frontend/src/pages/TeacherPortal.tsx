import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, CardActions, Button, Chip, Avatar,
  Paper, Tabs, Tab, Divider, CircularProgress, Alert, IconButton, List, ListItem,
  ListItemIcon, ListItemText, ListItemSecondaryAction, TextField, Dialog, DialogTitle,
  DialogContent, DialogActions, Select, MenuItem, FormControl, InputLabel, Fab,
  Table, TableHead, TableBody, TableRow, TableCell, TableContainer, Snackbar
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import ScheduleIcon from '@mui/icons-material/Schedule';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import PeopleIcon from '@mui/icons-material/People';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import PlayCircleIcon from '@mui/icons-material/PlayCircle';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DescriptionIcon from '@mui/icons-material/Description';
import LinkIcon from '@mui/icons-material/Link';
import WorkIcon from '@mui/icons-material/Work';
import InsightsIcon from '@mui/icons-material/Insights';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AssignmentIcon from '@mui/icons-material/Assignment';
import GradeIcon from '@mui/icons-material/Grade';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import PersonIcon from '@mui/icons-material/Person';
import SaveIcon from '@mui/icons-material/Save';
import LockIcon from '@mui/icons-material/Lock';
import apiClient from '../api/client';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const getResourceIcon = (type: string) => {
  switch (type?.toUpperCase()) {
    case 'VIDEO': return <PlayCircleIcon sx={{ color: '#E91E63' }} />;
    case 'DOCUMENT': return <PictureAsPdfIcon sx={{ color: '#F44336' }} />;
    case 'PRESENTATION': return <DescriptionIcon sx={{ color: '#FF9800' }} />;
    case 'LINK': return <LinkIcon sx={{ color: '#2196F3' }} />;
    default: return <DescriptionIcon sx={{ color: '#9E9E9E' }} />;
  }
};

const TeacherPortal: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [portalData, setPortalData] = useState<any>(null);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedModule, setSelectedModule] = useState<any>(null);
  const [noTeacherId, setNoTeacherId] = useState(false);
  const [newResource, setNewResource] = useState({
    title: '',
    description: '',
    resourceType: 'DOCUMENT',
    isVisible: true
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  // Assignment management state
  const [assignments, setAssignments] = useState<any[]>([]);
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [gradeDialogOpen, setGradeDialogOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [assignmentFile, setAssignmentFile] = useState<File | null>(null);
  const [newAssignment, setNewAssignment] = useState({
    title: '',
    description: '',
    dueDate: '',
    maxPoints: 100,
    allowsFileUpload: true,
    maxFileSizeMB: 10,
    allowedFileTypes: 'pdf,doc,docx,zip'
  });
  const [gradeData, setGradeData] = useState({
    submissionId: '',
    grade: 0,
    feedback: ''
  });
  
  // Absence marking state
  const [selectedScheduleForAbsence, setSelectedScheduleForAbsence] = useState<any>(null);
  const [classStudents, setClassStudents] = useState<any[]>([]);
  const [selectedAbsentStudents, setSelectedAbsentStudents] = useState<Set<string>>(new Set());
  const [absenceLoading, setAbsenceLoading] = useState(false);
  
  // Profile state
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [profileEdit, setProfileEdit] = useState({ nom: '', prenom: '', email: '', specialite: '', competences: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  // For demo, using a mock teacher ID - in real app, get from auth context
  const teacherId = localStorage.getItem('teacherId') || '';

  useEffect(() => {
    const fetchData = async () => {
      if (!teacherId) {
        setLoading(false);
        setNoTeacherId(true);
        return;
      }
      try {
        setLoading(true);
        const response = await apiClient.get(`/portal/teacher/${teacherId}`);
        if (response.data.success) {
          setPortalData(response.data.data);
        }
        
        // Fetch teacher's assignments
        try {
          const assignResponse = await apiClient.get(`/assignments/teacher/${teacherId}`);
          if (assignResponse.data.success) {
            setAssignments(assignResponse.data.data || []);
          }
        } catch (err) {
          console.error('Error fetching assignments:', err);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load portal data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [teacherId]);

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // Initialize profile form when portal data loads
  useEffect(() => {
    if (portalData?.teacher) {
      setProfileEdit({
        nom: portalData.teacher.nom || '',
        prenom: portalData.teacher.prenom || '',
        email: portalData.teacher.email || '',
        specialite: portalData.teacher.specialite || '',
        competences: portalData.teacher.competences || ''
      });
    }
  }, [portalData]);

  const handleProfileUpdate = async () => {
    try {
      await apiClient.put(`/auth/profile/teacher/${teacherId}`, profileEdit);
      setSnackbar({ open: true, message: 'Profile updated successfully!', severity: 'success' });
      setProfileDialogOpen(false);
      // Refresh portal data
      const response = await apiClient.get(`/portal/teacher/${teacherId}`);
      if (response.data.success) setPortalData(response.data.data);
    } catch (err: any) {
      setSnackbar({ open: true, message: err.response?.data?.message || 'Failed to update profile', severity: 'error' });
    }
  };

  const handlePasswordChange = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setSnackbar({ open: true, message: 'Passwords do not match', severity: 'error' });
      return;
    }
    try {
      const userId = localStorage.getItem('userId');
      await apiClient.post(`/auth/change-password/${userId}`, passwordForm);
      setSnackbar({ open: true, message: 'Password changed successfully!', severity: 'success' });
      setPasswordDialogOpen(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      setSnackbar({ open: true, message: err.response?.data?.message || 'Failed to change password', severity: 'error' });
    }
  };

  const handleOpenUploadDialog = (module: any) => {
    setSelectedModule(module);
    setUploadDialogOpen(true);
    setNewResource({ title: '', description: '', resourceType: 'DOCUMENT', isVisible: true });
    setSelectedFile(null);
  };

  const handleUploadResource = async () => {
    if (!selectedFile) {
      alert('Please select a file to upload');
      return;
    }
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('title', newResource.title);
      formData.append('description', newResource.description || '');
      formData.append('resourceType', newResource.resourceType);
      formData.append('isVisible', newResource.isVisible.toString());

      await apiClient.post(`/resources/module/${selectedModule.module.id}/teacher/${teacherId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setUploadDialogOpen(false);
      setNewResource({ title: '', description: '', resourceType: 'DOCUMENT', isVisible: true });
      setSelectedFile(null);
      // Refresh data
      const response = await apiClient.get(`/portal/teacher/${teacherId}`);
      if (response.data.success) {
        setPortalData(response.data.data);
      }
    } catch (err: any) {
      console.error('Failed to upload resource:', err);
      alert('Failed to upload resource: ' + (err.response?.data?.message || err.message));
    }
  };

  if (loading) {
    return (
      <Layout>
        <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', gap: 2 }}>
          <CircularProgress size={60} sx={{ color: '#10B981' }} />
          <Typography sx={{ color: '#64748B' }}>Loading your dashboard...</Typography>
        </Box>
      </Layout>
    );
  }

  if (noTeacherId) {
    return (
      <Layout>
        <Box sx={{ 
          minHeight: '70vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 3
        }}>
          <WorkIcon sx={{ fontSize: 120, color: '#D1FAE5' }} />
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#1E293B' }}>
            Teacher Portal
          </Typography>
          <Typography sx={{ color: '#64748B', textAlign: 'center', maxWidth: 400 }}>
            To access the teacher portal, please log in as a teacher first.
            Go to the Teachers management page to create a teacher, then use their ID to access this portal.
          </Typography>
          <Alert severity="info" sx={{ maxWidth: 500 }}>
            <Typography variant="body2">
              <strong>Demo Mode:</strong> To test, add a teacher ID to localStorage:
              <br />
              <code style={{ fontSize: '0.75rem' }}>localStorage.setItem('teacherId', 'YOUR_TEACHER_ID')</code>
            </Typography>
          </Alert>
        </Box>
      </Layout>
    );
  }

  return (
    <Layout>
      <Box sx={{ 
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        mx: -3, mt: -3, p: 3
      }}>
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Paper
            elevation={0}
            sx={{
              p: 4,
              mb: 4,
              borderRadius: 4,
              background: 'linear-gradient(135deg, #059669 0%, #10B981 50%, #34D399 100%)',
              color: 'white',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <Box sx={{ position: 'absolute', right: -50, top: -50, opacity: 0.1 }}>
              <WorkIcon sx={{ fontSize: 300 }} />
            </Box>
            <Grid container spacing={3} alignItems="center">
              <Grid item>
                <Avatar
                  sx={{
                    width: 80,
                    height: 80,
                    bgcolor: 'rgba(255,255,255,0.2)',
                    border: '3px solid rgba(255,255,255,0.3)'
                  }}
                >
                  {portalData?.teacher?.prenom?.[0] || 'T'}
                </Avatar>
              </Grid>
              <Grid item xs>
                <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
                  Welcome, Prof. {portalData?.teacher?.nom || 'Teacher'}! 🎓
                </Typography>
                <Typography variant="h6" sx={{ opacity: 0.9 }}>
                  {portalData?.teacher?.specialite || 'Your Specialty'}
                </Typography>
              </Grid>
              <Grid item>
                <Grid container spacing={3}>
                  <Grid item sx={{ textAlign: 'center' }}>
                    <Typography variant="h3" sx={{ fontWeight: 800 }}>
                      {portalData?.teachingModules?.length || 0}
                    </Typography>
                    <Typography sx={{ opacity: 0.9 }}>Courses</Typography>
                  </Grid>
                  <Grid item sx={{ textAlign: 'center' }}>
                    <Typography variant="h3" sx={{ fontWeight: 800 }}>
                      {portalData?.totalStudents || 0}
                    </Typography>
                    <Typography sx={{ opacity: 0.9 }}>Students</Typography>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Paper>
        </motion.div>

        {/* Quick Stats */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {[
            { label: 'Teaching Courses', value: portalData?.teachingModules?.length || 0, icon: <MenuBookIcon />, color: '#10B981' },
            { label: 'Total Students', value: portalData?.totalStudents || 0, icon: <PeopleIcon />, color: '#6366F1' },
            { label: 'Resources Uploaded', value: portalData?.totalResources || 0, icon: <CloudUploadIcon />, color: '#F59E0B' },
            { label: 'Scheduled Classes', value: portalData?.schedules?.length || 0, icon: <ScheduleIcon />, color: '#EF4444' },
          ].map((stat, i) => (
            <Grid item xs={6} md={3} key={stat.label}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <Card
                  sx={{
                    borderRadius: 3,
                    border: 'none',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 8px 30px rgba(0,0,0,0.12)'
                    }
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="h3" sx={{ fontWeight: 800, color: stat.color }}>
                          {stat.value}
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 500 }}>
                          {stat.label}
                        </Typography>
                      </Box>
                      <Avatar sx={{ bgcolor: `${stat.color}15`, width: 56, height: 56 }}>
                        {React.cloneElement(stat.icon, { sx: { color: stat.color, fontSize: 28 } })}
                      </Avatar>
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>

        {/* Tabs Navigation */}
        <Paper elevation={0} sx={{ borderRadius: 3, mb: 3, overflow: 'hidden' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            sx={{
              px: 2,
              bgcolor: 'white',
              '& .MuiTab-root': {
                fontWeight: 600,
                textTransform: 'none',
                fontSize: '1rem',
                minHeight: 64
              },
              '& .Mui-selected': { color: '#10B981' },
              '& .MuiTabs-indicator': { bgcolor: '#10B981', height: 3, borderRadius: '3px 3px 0 0' }
            }}
          >
            <Tab icon={<MenuBookIcon />} label="My Courses" iconPosition="start" />
            <Tab icon={<AssignmentIcon />} label="Assignments" iconPosition="start" />
            <Tab icon={<UploadFileIcon />} label="Resources" iconPosition="start" />
            <Tab icon={<ScheduleIcon />} label="Schedule" iconPosition="start" />
            <Tab icon={<CheckCircleIcon />} label="Mark Absences" iconPosition="start" />
            <Tab icon={<PersonIcon />} label="Profile" iconPosition="start" />
          </Tabs>
        </Paper>

        {/* Courses Tab */}
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            {(portalData?.teachingModules || []).map((tm: any, index: number) => (
              <Grid item xs={12} md={6} lg={4} key={tm.module?.id || index}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <Card
                    sx={{
                      borderRadius: 4,
                      overflow: 'hidden',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                      '&:hover': { boxShadow: '0 8px 40px rgba(16,185,129,0.15)' }
                    }}
                  >
                    <Box sx={{
                      height: 8,
                      background: `linear-gradient(90deg, #059669, #34D399)`
                    }} />
                    <CardContent sx={{ p: 3, flexGrow: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E293B', mb: 0.5 }}>
                            {tm.module?.nom || 'Module'}
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#64748B' }}>
                            {tm.filiere?.nom || 'Filière'} • Sem {tm.module?.semestre || '-'}
                          </Typography>
                        </Box>
                        <Chip
                          label={`${tm.studentCount || 0} students`}
                          size="small"
                          sx={{
                            bgcolor: '#D1FAE5',
                            color: '#047857',
                            fontWeight: 600
                          }}
                        />
                      </Box>
                      
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>
                          Groups: {tm.groups?.join(', ') || 'None'}
                        </Typography>
                      </Box>

                      <Divider sx={{ my: 2 }} />

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2" sx={{ color: '#64748B' }}>
                          <strong>{tm.resources?.length || 0}</strong> resources uploaded
                        </Typography>
                        <Chip
                          label={tm.module?.statut || 'Active'}
                          size="small"
                          sx={{ bgcolor: '#F0FDF4', color: '#15803D' }}
                        />
                      </Box>
                    </CardContent>
                    <CardActions sx={{ px: 3, pb: 3, pt: 0 }}>
                      <Button
                        fullWidth
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => handleOpenUploadDialog(tm)}
                        sx={{
                          bgcolor: '#10B981',
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 600,
                          '&:hover': { bgcolor: '#059669' }
                        }}
                      >
                        Add Resource
                      </Button>
                    </CardActions>
                  </Card>
                </motion.div>
              </Grid>
            ))}
            {(portalData?.teachingModules?.length || 0) === 0 && (
              <Grid item xs={12}>
                <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
                  <MenuBookIcon sx={{ fontSize: 64, color: '#E2E8F0', mb: 2 }} />
                  <Typography variant="h6" sx={{ color: '#64748B' }}>No courses assigned</Typography>
                  <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                    You haven't been assigned to any courses yet
                  </Typography>
                </Paper>
              </Grid>
            )}
          </Grid>
        </TabPanel>

        {/* Assignments Tab */}
        <TabPanel value={tabValue} index={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>My Assignments</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setNewAssignment({
                  title: '',
                  description: '',
                  dueDate: '',
                  maxPoints: 100,
                  allowsFileUpload: true,
                  maxFileSizeMB: 10,
                  allowedFileTypes: 'pdf,doc,docx,zip'
                });
                setSelectedModule(null);
                setAssignmentFile(null);
                setAssignmentDialogOpen(true);
              }}
              sx={{
                bgcolor: '#10B981',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { bgcolor: '#059669' }
              }}
            >
              Create Assignment
            </Button>
          </Box>
          
          <Grid container spacing={3}>
            {assignments.map((assignment, index) => (
              <Grid item xs={12} md={6} key={assignment.id || index}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <Card
                    sx={{
                      borderRadius: 4,
                      overflow: 'hidden',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                      '&:hover': { boxShadow: '0 8px 40px rgba(16,185,129,0.15)' }
                    }}
                  >
                    <Box sx={{
                      height: 8,
                      background: new Date(assignment.dueDate) < new Date() ? 
                        'linear-gradient(90deg, #EF4444, #F87171)' :
                        'linear-gradient(90deg, #059669, #34D399)'
                    }} />
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E293B', mb: 0.5 }}>
                            {assignment.title}
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#64748B' }}>
                            {assignment.module?.nom || 'Module'}
                          </Typography>
                        </Box>
                        <Chip
                          label={new Date(assignment.dueDate) < new Date() ? 'Past Due' : 'Active'}
                          size="small"
                          sx={{
                            bgcolor: new Date(assignment.dueDate) < new Date() ? '#FEE2E2' : '#D1FAE5',
                            color: new Date(assignment.dueDate) < new Date() ? '#991B1B' : '#047857',
                            fontWeight: 600
                          }}
                        />
                      </Box>
                      
                      <Typography variant="body2" sx={{ color: '#64748B', mb: 2 }}>
                        {assignment.description?.substring(0, 100)}{assignment.description?.length > 100 ? '...' : ''}
                      </Typography>
                      
                      {assignment.attachmentFileName && (
                        <Box sx={{ mb: 2, p: 1.5, bgcolor: '#F8FAFC', borderRadius: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                          <AttachFileIcon sx={{ color: '#64748B', fontSize: 18 }} />
                          <Typography variant="body2" sx={{ color: '#64748B' }}>
                            {assignment.attachmentFileName}
                          </Typography>
                        </Box>
                      )}
                      
                      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                        <Chip 
                          icon={<ScheduleIcon />} 
                          label={`Due: ${new Date(assignment.dueDate).toLocaleDateString()}`}
                          size="small"
                          variant="outlined"
                        />
                        <Chip 
                          icon={<GradeIcon />} 
                          label={`${assignment.maxPoints} pts`}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                    </CardContent>
                    <CardActions sx={{ px: 3, pb: 3, pt: 0 }}>
                      <Button
                        fullWidth
                        variant="contained"
                        startIcon={<GradeIcon />}
                        onClick={async () => {
                          setSelectedAssignment(assignment);
                          try {
                            const response = await apiClient.get(`/assignments/submissions/assignment/${assignment.id}`);
                            if (response.data.success) {
                              setSubmissions(response.data.data || []);
                            }
                          } catch (err) {
                            console.error('Error fetching submissions:', err);
                            setSubmissions([]);
                          }
                          setGradeDialogOpen(true);
                        }}
                        sx={{
                          bgcolor: '#6366F1',
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 600,
                          '&:hover': { bgcolor: '#4F46E5' }
                        }}
                      >
                        View Submissions & Grade
                      </Button>
                    </CardActions>
                  </Card>
                </motion.div>
              </Grid>
            ))}
            {assignments.length === 0 && (
              <Grid item xs={12}>
                <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
                  <AssignmentIcon sx={{ fontSize: 64, color: '#E2E8F0', mb: 2 }} />
                  <Typography variant="h6" sx={{ color: '#64748B' }}>No assignments created</Typography>
                  <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                    Click "Create Assignment" to add your first assignment
                  </Typography>
                </Paper>
              </Grid>
            )}
          </Grid>
        </TabPanel>

        {/* Resources Tab */}
        <TabPanel value={tabValue} index={2}>
          <Paper sx={{ borderRadius: 3, p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>All Uploaded Resources</Typography>
            {portalData?.teachingModules?.map((tm: any, i: number) => (
              <Box key={tm.module?.id || i} sx={{ mb: 4 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#10B981', mb: 2 }}>
                  {tm.module?.nom}
                </Typography>
                {(tm.resources?.length || 0) === 0 ? (
                  <Typography variant="body2" sx={{ color: '#94A3B8', ml: 2 }}>
                    No resources uploaded yet
                  </Typography>
                ) : (
                  <List sx={{ bgcolor: '#F8FAFC', borderRadius: 2 }}>
                    {tm.resources?.map((resource: any, j: number) => (
                      <ListItem key={resource.id || j} sx={{ borderRadius: 1.5 }}>
                        <ListItemIcon>{getResourceIcon(resource.resourceType)}</ListItemIcon>
                        <ListItemText
                          primary={resource.title}
                          secondary={`${resource.resourceType} • ${resource.isVisible ? 'Visible' : 'Hidden'}`}
                        />
                        <ListItemSecondaryAction>
                          <IconButton size="small" sx={{ color: '#6366F1', mr: 1 }}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton size="small" sx={{ color: '#EF4444' }}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>
                )}
              </Box>
            ))}
          </Paper>
        </TabPanel>

        {/* Schedule Tab */}
        <TabPanel value={tabValue} index={3}>
          <Paper sx={{ borderRadius: 3, p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>My Schedule</Typography>
            {(portalData?.schedules?.length || 0) === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <CalendarTodayIcon sx={{ fontSize: 64, color: '#E2E8F0', mb: 2 }} />
                <Typography sx={{ color: '#64748B' }}>No schedule available</Typography>
              </Box>
            ) : (
              <Grid container spacing={2}>
                {portalData?.schedules?.map((schedule: any, i: number) => (
                  <Grid item xs={12} md={6} key={schedule.id || i}>
                    <Card variant="outlined" sx={{ borderRadius: 2 }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Box>
                            <Chip label={schedule.jourSemaine} size="small" sx={{ mb: 1, fontWeight: 600, bgcolor: '#D1FAE5', color: '#047857' }} />
                            <Typography variant="h6">{schedule.module?.nom || 'Module'}</Typography>
                            <Typography variant="body2" sx={{ color: '#64748B' }}>
                              {schedule.heureDebut} - {schedule.heureFin} • {schedule.salle?.nomSalle || 'Room'}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                              Group: {schedule.groupeId}
                            </Typography>
                          </Box>
                          <Chip label={schedule.typeSeance || 'Course'} color="success" />
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Paper>
        </TabPanel>

        {/* Mark Absences Tab */}
        <TabPanel value={tabValue} index={4}>
          <Paper sx={{ borderRadius: 3, p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
              <CheckCircleIcon sx={{ color: '#10B981' }} /> Mark Student Absences for Past Classes
            </Typography>
            
            {/* Step 1: Select Past Class */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                Select a past class to mark absences
              </Typography>
              {(portalData?.schedules?.filter((s: any) => s.jourSemaine && new Date(s.jourSemaine) < new Date()).length || 0) === 0 ? (
                <Alert severity="info">No past classes available. You can only mark absences for classes that have already occurred.</Alert>
              ) : (
                <Grid container spacing={2}>
                  {portalData?.schedules
                    ?.filter((schedule: any) => {
                      // Filter for past classes only
                      if (!schedule.jourSemaine) return false;
                      const scheduleDate = new Date(schedule.jourSemaine);
                      const today = new Date();
                      // Set today to start of day for fair comparison
                      today.setHours(0, 0, 0, 0);
                      return scheduleDate < today;
                    })
                    ?.map((schedule: any, i: number) => (
                    <Grid item xs={12} md={6} key={schedule.id || i}>
                      <Card 
                        sx={{ 
                          cursor: 'pointer',
                          borderRadius: 2,
                          border: selectedScheduleForAbsence?.id === schedule.id ? '2px solid #10B981' : '1px solid #E2E8F0',
                          bgcolor: selectedScheduleForAbsence?.id === schedule.id ? '#F0FDF4' : 'white',
                          transition: 'all 0.2s',
                          '&:hover': { boxShadow: 2 }
                        }}
                        onClick={() => {
                          setSelectedScheduleForAbsence(schedule);
                          setClassStudents([]);
                          setSelectedAbsentStudents(new Set());
                        }}
                      >
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                            <Box>
                              <Chip label={schedule.jourSemaine} size="small" sx={{ mb: 1, fontWeight: 600 }} />
                            </Box>
                            <Chip 
                              label="Past" 
                              size="small" 
                              sx={{ bgcolor: '#DBEAFE', color: '#0369A1', fontWeight: 600 }}
                            />
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box>
                              <Typography variant="h6">{schedule.module?.nom || 'Module'}</Typography>
                              <Typography variant="body2" sx={{ color: '#64748B' }}>
                                {schedule.heureDebut} - {schedule.heureFin} • Week {schedule.semaine}
                              </Typography>
                              <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                                Group: {schedule.groupeId}
                              </Typography>
                            </Box>
                            {selectedScheduleForAbsence?.id === schedule.id && (
                              <CheckCircleIcon sx={{ color: '#10B981', fontSize: 32 }} />
                            )}
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>

            {selectedScheduleForAbsence && (
              <>
                {/* Step 2: Select Students */}
                <Box sx={{ mb: 4, p: 2, bgcolor: '#F8FAFC', borderRadius: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                    Selected: {selectedScheduleForAbsence.module?.nom} • {selectedScheduleForAbsence.jourSemaine} {selectedScheduleForAbsence.heureDebut}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 3 }}>
                    Mark absent students for this class (date: {selectedScheduleForAbsence.jourSemaine})
                  </Typography>
                  {absenceLoading ? (
                    <CircularProgress />
                  ) : classStudents.length === 0 ? (
                    <Alert severity="info">
                      Click "Load Students" to fetch the list of students in this class
                    </Alert>
                  ) : (
                    <Box sx={{ maxHeight: 400, overflow: 'auto', border: '1px solid #E2E8F0', borderRadius: 2, p: 2 }}>
                      {classStudents.map((student: any) => (
                        <Box
                          key={student.id}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            p: 1.5,
                            borderRadius: 1,
                            bgcolor: selectedAbsentStudents.has(student.id) ? '#FEF3C7' : 'transparent',
                            '&:hover': { bgcolor: '#F8FAFC' }
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={selectedAbsentStudents.has(student.id)}
                            onChange={(e) => {
                              const newSet = new Set(selectedAbsentStudents);
                              if (e.target.checked) {
                                newSet.add(student.id);
                              } else {
                                newSet.delete(student.id);
                              }
                              setSelectedAbsentStudents(newSet);
                            }}
                            style={{ marginRight: 12, cursor: 'pointer', width: 18, height: 18 }}
                          />
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {student.prenom} {student.nom}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                              {student.email}
                            </Typography>
                          </Box>
                          {selectedAbsentStudents.has(student.id) && (
                            <Chip label="Absent" size="small" sx={{ bgcolor: '#FCD34D', color: '#92400E', fontWeight: 600 }} />
                          )}
                        </Box>
                      ))}
                    </Box>
                  )}
                </Box>

                {/* Action Buttons */}
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      setSelectedScheduleForAbsence(null);
                      setClassStudents([]);
                      setSelectedAbsentStudents(new Set());
                    }}
                  >
                    Reset
                  </Button>
                  {classStudents.length === 0 && (
                    <Button
                      variant="contained"
                      onClick={async () => {
                        try {
                          setAbsenceLoading(true);
                          const response = await apiClient.get(
                            `/students/group/${selectedScheduleForAbsence.groupeId}`
                          );
                          if (response.data.success) {
                            setClassStudents(response.data.data || []);
                          }
                        } catch (err: any) {
                          console.error('Error loading students:', err);
                          alert('Failed to load students: ' + (err.response?.data?.message || err.message));
                        } finally {
                          setAbsenceLoading(false);
                        }
                      }}
                      sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
                    >
                      Load Students
                    </Button>
                  )}
                  {classStudents.length > 0 && (
                    <Button
                      variant="contained"
                      startIcon={<SaveIcon />}
                      onClick={async () => {
                        try {
                          setAbsenceLoading(true);
                          const absentIds = Array.from(selectedAbsentStudents);
                          
                          await apiClient.post('/absences/batch-mark', {
                            absentStudentIds: absentIds
                          }, {
                            params: {
                              scheduleId: selectedScheduleForAbsence.id,
                              date: selectedScheduleForAbsence.jourSemaine,
                              teacherId: teacherId
                            }
                          });
                          
                          setSnackbar({
                            open: true,
                            message: `Marked ${absentIds.length} student(s) as absent`,
                            severity: 'success'
                          });
                          
                          // Reset form
                          setSelectedScheduleForAbsence(null);
                          setClassStudents([]);
                          setSelectedAbsentStudents(new Set());
                        } catch (err: any) {
                          console.error('Error marking absences:', err);
                          setSnackbar({
                            open: true,
                            message: 'Failed to mark absences: ' + (err.response?.data?.message || err.message),
                            severity: 'error'
                          });
                        } finally {
                          setAbsenceLoading(false);
                        }
                      }}
                      disabled={selectedAbsentStudents.size === 0}
                      sx={{ bgcolor: '#10B981', '&:hover': { bgcolor: '#059669' } }}
                    >
                      Save Absences ({selectedAbsentStudents.size})
                    </Button>
                  )}
                </Box>
              </>
            )}
          </Paper>
        </TabPanel>

        {/* Profile Tab */}
        <TabPanel value={tabValue} index={5}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ borderRadius: 3, p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PersonIcon sx={{ color: '#10B981' }} /> Personal Information
                </Typography>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Full Name</Typography>
                  <Typography variant="h6">{portalData?.teacher?.prenom} {portalData?.teacher?.nom}</Typography>
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Email</Typography>
                  <Typography>{portalData?.teacher?.email}</Typography>
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Specialty</Typography>
                  <Typography>{portalData?.teacher?.specialite || 'N/A'}</Typography>
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Status</Typography>
                  <Chip label={portalData?.teacher?.statusEmploi || 'ACTIF'} color="success" size="small" />
                </Box>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={() => setProfileDialogOpen(true)}
                  sx={{ mr: 2, bgcolor: '#10B981', '&:hover': { bgcolor: '#059669' } }}
                >
                  Edit Profile
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<LockIcon />}
                  onClick={() => setPasswordDialogOpen(true)}
                >
                  Change Password
                </Button>
              </Paper>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper sx={{ borderRadius: 3, p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <InsightsIcon sx={{ color: '#6366F1' }} /> Teaching Summary
                </Typography>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Teaching Modules</Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: '#10B981' }}>{portalData?.teachingModules?.length || 0}</Typography>
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Total Students</Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: '#6366F1' }}>
                    {new Set(portalData?.teachingModules?.flatMap((m: any) => m.students?.map((s: any) => s.id) || [])).size || 0}
                  </Typography>
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Assignments Created</Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: '#F59E0B' }}>{assignments.length}</Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Upload Resource Dialog */}
        <Dialog open={uploadDialogOpen} onClose={() => setUploadDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>
            Add Resource to {selectedModule?.module?.nom}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                label="Title"
                fullWidth
                value={newResource.title}
                onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
              />
              <TextField
                label="Description"
                fullWidth
                multiline
                rows={3}
                value={newResource.description}
                onChange={(e) => setNewResource({ ...newResource, description: e.target.value })}
              />
              <FormControl fullWidth>
                <InputLabel>Resource Type</InputLabel>
                <Select
                  value={newResource.resourceType}
                  label="Resource Type"
                  onChange={(e) => setNewResource({ ...newResource, resourceType: e.target.value })}
                >
                  <MenuItem value="DOCUMENT">Document</MenuItem>
                  <MenuItem value="VIDEO">Video</MenuItem>
                  <MenuItem value="PRESENTATION">Presentation</MenuItem>
                  <MenuItem value="EXERCISE">Exercise</MenuItem>
                  <MenuItem value="EXAM">Exam</MenuItem>
                  <MenuItem value="ASSIGNMENT">Assignment</MenuItem>
                  <MenuItem value="LINK">Link</MenuItem>
                  <MenuItem value="OTHER">Other</MenuItem>
                </Select>
              </FormControl>
              <Box sx={{ width: '100%' }}>
                <input
                  accept="*/*"
                  style={{ display: 'none' }}
                  id="file-upload"
                  type="file"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setSelectedFile(file);
                      if (!newResource.title) {
                        setNewResource({ ...newResource, title: file.name });
                      }
                    }
                  }}
                />
                <label htmlFor="file-upload">
                  <Button
                    variant="outlined"
                    component="span"
                    fullWidth
                    sx={{
                      py: 1.5,
                      borderStyle: 'dashed',
                      borderWidth: 2,
                      textTransform: 'none'
                    }}
                  >
                    {selectedFile ? selectedFile.name : 'Choose File to Upload'}
                  </Button>
                </label>
                {selectedFile && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    File size: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </Typography>
                )}
              </Box>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setUploadDialogOpen(false)} sx={{ textTransform: 'none' }}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleUploadResource}
              disabled={!newResource.title || !selectedFile}
              sx={{
                bgcolor: '#10B981',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { bgcolor: '#059669' }
              }}
            >
              Upload Resource
            </Button>
          </DialogActions>
        </Dialog>

        {/* Create Assignment Dialog */}
        <Dialog open={assignmentDialogOpen} onClose={() => setAssignmentDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>
            Create New Assignment
          </DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Select Module</InputLabel>
                <Select
                  value={selectedModule?.module?.id || ''}
                  label="Select Module"
                  onChange={(e) => {
                    const module = portalData?.teachingModules?.find((tm: any) => tm.module?.id === e.target.value);
                    setSelectedModule(module);
                  }}
                >
                  {(portalData?.teachingModules || []).map((tm: any) => (
                    <MenuItem key={tm.module?.id} value={tm.module?.id}>
                      {tm.module?.nom} ({tm.filiere?.nom})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Assignment Title"
                fullWidth
                value={newAssignment.title}
                onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
              />
              <TextField
                label="Description / Instructions"
                fullWidth
                multiline
                rows={4}
                value={newAssignment.description}
                onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
              />
              <TextField
                label="Due Date"
                type="datetime-local"
                fullWidth
                value={newAssignment.dueDate}
                onChange={(e) => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="Maximum Points"
                type="number"
                fullWidth
                value={newAssignment.maxPoints}
                onChange={(e) => setNewAssignment({ ...newAssignment, maxPoints: parseInt(e.target.value) || 100 })}
              />
              <TextField
                label="Maximum File Size (MB)"
                type="number"
                fullWidth
                value={newAssignment.maxFileSizeMB}
                onChange={(e) => setNewAssignment({ ...newAssignment, maxFileSizeMB: parseInt(e.target.value) || 10 })}
              />
              <TextField
                label="Allowed File Types (comma-separated)"
                fullWidth
                value={newAssignment.allowedFileTypes}
                onChange={(e) => setNewAssignment({ ...newAssignment, allowedFileTypes: e.target.value })}
                helperText="Example: pdf,doc,docx,zip"
              />
              
              {/* File attachment for assignment instructions */}
              <Divider sx={{ my: 1 }} />
              <Typography variant="subtitle2" sx={{ color: '#64748B', fontWeight: 600 }}>
                Attach Instructions/Rubric (Optional)
              </Typography>
              <Box sx={{ width: '100%' }}>
                <input
                  accept="*/*"
                  style={{ display: 'none' }}
                  id="assignment-file-upload"
                  type="file"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setAssignmentFile(file);
                    }
                  }}
                />
                <label htmlFor="assignment-file-upload">
                  <Button
                    variant="outlined"
                    component="span"
                    fullWidth
                    startIcon={<AttachFileIcon />}
                    sx={{
                      py: 1.5,
                      borderStyle: 'dashed',
                      borderWidth: 2,
                      textTransform: 'none'
                    }}
                  >
                    {assignmentFile ? assignmentFile.name : 'Attach File (Instructions, Rubric, etc.)'}
                  </Button>
                </label>
                {assignmentFile && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    File size: {(assignmentFile.size / 1024 / 1024).toFixed(2)} MB
                  </Typography>
                )}
              </Box>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setAssignmentDialogOpen(false)} sx={{ textTransform: 'none' }}>
              Cancel
            </Button>
            <Button
              variant="contained"
              disabled={!newAssignment.title || !newAssignment.dueDate || !selectedModule}
              onClick={async () => {
                try {
                  // Use multipart form if file is attached
                  if (assignmentFile) {
                    const formData = new FormData();
                    formData.append('title', newAssignment.title);
                    formData.append('description', newAssignment.description || '');
                    formData.append('dueDate', newAssignment.dueDate);
                    formData.append('maxPoints', newAssignment.maxPoints.toString());
                    formData.append('allowsFileUpload', newAssignment.allowsFileUpload.toString());
                    formData.append('maxFileSizeMB', newAssignment.maxFileSizeMB.toString());
                    formData.append('allowedFileTypes', newAssignment.allowedFileTypes || '');
                    formData.append('file', assignmentFile);
                    
                    await apiClient.post(
                      `/assignments/module/${selectedModule.module.id}/teacher/${teacherId}/with-file`,
                      formData,
                      {
                        headers: {
                          'Content-Type': 'multipart/form-data',
                        },
                      }
                    );
                  } else {
                    await apiClient.post(
                      `/assignments/module/${selectedModule.module.id}/teacher/${teacherId}`,
                      {
                        title: newAssignment.title,
                        description: newAssignment.description,
                        dueDate: newAssignment.dueDate,
                        maxPoints: newAssignment.maxPoints,
                        allowsFileUpload: newAssignment.allowsFileUpload,
                        maxFileSizeMB: newAssignment.maxFileSizeMB,
                        allowedFileTypes: newAssignment.allowedFileTypes
                      }
                    );
                  }
                  
                  // Refresh assignments
                  const assignResponse = await apiClient.get(`/assignments/teacher/${teacherId}`);
                  if (assignResponse.data.success) {
                    setAssignments(assignResponse.data.data || []);
                  }
                  
                  setAssignmentDialogOpen(false);
                  setAssignmentFile(null);
                  setNewAssignment({
                    title: '',
                    description: '',
                    dueDate: '',
                    maxPoints: 100,
                    allowsFileUpload: true,
                    maxFileSizeMB: 10,
                    allowedFileTypes: 'pdf,doc,docx,zip'
                  });
                } catch (err: any) {
                  console.error('Error creating assignment:', err);
                  alert('Failed to create assignment: ' + (err.response?.data?.message || err.message));
                }
              }}
              sx={{
                bgcolor: '#10B981',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { bgcolor: '#059669' }
              }}
            >
              Create Assignment
            </Button>
          </DialogActions>
        </Dialog>

        {/* Grade Submissions Dialog */}
        <Dialog open={gradeDialogOpen} onClose={() => setGradeDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>
            Submissions for: {selectedAssignment?.title}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ py: 2 }}>
              {submissions.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <AssignmentIcon sx={{ fontSize: 64, color: '#E2E8F0', mb: 2 }} />
                  <Typography variant="h6" sx={{ color: '#64748B' }}>No submissions yet</Typography>
                  <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                    Students haven't submitted their work yet
                  </Typography>
                </Box>
              ) : (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Student</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Submitted</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>File</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Grade</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {submissions.map((submission: any) => (
                        <TableRow key={submission.id}>
                          <TableCell>
                            {submission.student?.prenom} {submission.student?.nom}
                          </TableCell>
                          <TableCell>
                            {new Date(submission.submissionDate).toLocaleString()}
                            {submission.isLate && (
                              <Chip label="Late" size="small" sx={{ ml: 1, bgcolor: '#FEE2E2', color: '#991B1B' }} />
                            )}
                          </TableCell>
                          <TableCell>
                            {submission.submittedFileName && (
                              <Button
                                size="small"
                                onClick={async () => {
                                  try {
                                    const response = await fetch(`${window.location.origin}${submission.submittedFileUrl}`, {
                                      headers: {
                                        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
                                      }
                                    });
                                    if (response.ok) {
                                      const blob = await response.blob();
                                      const url = window.URL.createObjectURL(blob);
                                      const a = document.createElement('a');
                                      a.href = url;
                                      a.download = submission.submittedFileName;
                                      document.body.appendChild(a);
                                      a.click();
                                      window.URL.revokeObjectURL(url);
                                      document.body.removeChild(a);
                                    }
                                  } catch (error) {
                                    console.error('Error downloading file:', error);
                                  }
                                }}
                                sx={{ textTransform: 'none' }}
                              >
                                📄 {submission.submittedFileName}
                              </Button>
                            )}
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={submission.status} 
                              size="small"
                              sx={{
                                bgcolor: submission.status === 'GRADED' ? '#D1FAE5' : 
                                        submission.status === 'LATE' ? '#FEF3C7' : '#E0E7FF',
                                color: submission.status === 'GRADED' ? '#047857' : 
                                       submission.status === 'LATE' ? '#92400E' : '#4338CA'
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            {submission.grade !== null ? (
                              <Typography sx={{ fontWeight: 600, color: '#10B981' }}>
                                {submission.grade} / {selectedAssignment?.maxPoints}
                              </Typography>
                            ) : (
                              <Typography sx={{ color: '#94A3B8' }}>Not graded</Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <Button
                              size="small"
                              variant="contained"
                              startIcon={<GradeIcon />}
                              onClick={() => {
                                setGradeData({
                                  submissionId: submission.id,
                                  grade: submission.grade || 0,
                                  feedback: submission.feedback || ''
                                });
                              }}
                              sx={{
                                bgcolor: '#6366F1',
                                textTransform: 'none',
                                '&:hover': { bgcolor: '#4F46E5' }
                              }}
                            >
                              Grade
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
              
              {/* Inline grading form */}
              {gradeData.submissionId && (
                <Box sx={{ mt: 3, p: 3, bgcolor: '#F8FAFC', borderRadius: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Grade Submission</Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={4}>
                      <TextField
                        label="Grade"
                        type="number"
                        fullWidth
                        value={gradeData.grade}
                        onChange={(e) => setGradeData({ ...gradeData, grade: parseFloat(e.target.value) || 0 })}
                        inputProps={{ min: 0, max: selectedAssignment?.maxPoints }}
                        helperText={`Max: ${selectedAssignment?.maxPoints}`}
                      />
                    </Grid>
                    <Grid item xs={12} md={8}>
                      <TextField
                        label="Feedback"
                        fullWidth
                        multiline
                        rows={2}
                        value={gradeData.feedback}
                        onChange={(e) => setGradeData({ ...gradeData, feedback: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                        <Button
                          onClick={() => setGradeData({ submissionId: '', grade: 0, feedback: '' })}
                          sx={{ textTransform: 'none' }}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="contained"
                          startIcon={<CheckCircleIcon />}
                          onClick={async () => {
                            try {
                              await apiClient.post(
                                `/assignments/submissions/${gradeData.submissionId}/grade`,
                                null,
                                {
                                  params: {
                                    grade: gradeData.grade,
                                    feedback: gradeData.feedback,
                                    teacherId: teacherId
                                  }
                                }
                              );
                              
                              // Refresh submissions
                              const response = await apiClient.get(`/assignments/submissions/assignment/${selectedAssignment.id}`);
                              if (response.data.success) {
                                setSubmissions(response.data.data || []);
                              }
                              
                              setGradeData({ submissionId: '', grade: 0, feedback: '' });
                            } catch (err: any) {
                              console.error('Error grading submission:', err);
                              alert('Failed to grade submission: ' + (err.response?.data?.message || err.message));
                            }
                          }}
                          sx={{
                            bgcolor: '#10B981',
                            textTransform: 'none',
                            fontWeight: 600,
                            '&:hover': { bgcolor: '#059669' }
                          }}
                        >
                          Save Grade
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              )}
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setGradeDialogOpen(false)} sx={{ textTransform: 'none' }}>
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* Profile Tab */}
        <TabPanel value={tabValue} index={4}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ borderRadius: 3, p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PersonIcon sx={{ color: '#10B981' }} /> Personal Information
                </Typography>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Full Name</Typography>
                  <Typography variant="h6">{portalData?.teacher?.prenom} {portalData?.teacher?.nom}</Typography>
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Email</Typography>
                  <Typography>{portalData?.teacher?.email}</Typography>
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Specialty</Typography>
                  <Typography>{portalData?.teacher?.specialite || 'N/A'}</Typography>
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Status</Typography>
                  <Chip label={portalData?.teacher?.statusEmploi || 'ACTIF'} color="success" size="small" />
                </Box>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={() => setProfileDialogOpen(true)}
                  sx={{ mr: 2, bgcolor: '#10B981', '&:hover': { bgcolor: '#059669' } }}
                >
                  Edit Profile
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<LockIcon />}
                  onClick={() => setPasswordDialogOpen(true)}
                >
                  Change Password
                </Button>
              </Paper>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper sx={{ borderRadius: 3, p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <InsightsIcon sx={{ color: '#6366F1' }} /> Teaching Summary
                </Typography>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Teaching Modules</Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: '#10B981' }}>{portalData?.teachingModules?.length || 0}</Typography>
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Total Students</Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: '#6366F1' }}>
                    {new Set(portalData?.teachingModules?.flatMap((m: any) => m.students?.map((s: any) => s.id) || [])).size || 0}
                  </Typography>
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Assignments Created</Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: '#F59E0B' }}>{assignments.length}</Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Profile Edit Dialog */}
        <Dialog open={profileDialogOpen} onClose={() => setProfileDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Edit Profile</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  value={profileEdit.prenom}
                  onChange={(e) => setProfileEdit({ ...profileEdit, prenom: e.target.value })}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  value={profileEdit.nom}
                  onChange={(e) => setProfileEdit({ ...profileEdit, nom: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={profileEdit.email}
                  onChange={(e) => setProfileEdit({ ...profileEdit, email: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Specialty"
                  value={profileEdit.specialite}
                  onChange={(e) => setProfileEdit({ ...profileEdit, specialite: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Competencies (JSON format)"
                  multiline
                  rows={3}
                  value={profileEdit.competences}
                  onChange={(e) => setProfileEdit({ ...profileEdit, competences: e.target.value })}
                  helperText='e.g. ["Java", "Python", "Machine Learning"]'
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setProfileDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleProfileUpdate} variant="contained" sx={{ bgcolor: '#10B981' }}>Save Changes</Button>
          </DialogActions>
        </Dialog>

        {/* Password Change Dialog */}
        <Dialog open={passwordDialogOpen} onClose={() => setPasswordDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Change Password</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Current Password"
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="New Password"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Confirm New Password"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPasswordDialogOpen(false)}>Cancel</Button>
            <Button onClick={handlePasswordChange} variant="contained" sx={{ bgcolor: '#10B981' }}>Change Password</Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar for notifications */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </Layout>
  );
};

export default TeacherPortal;
