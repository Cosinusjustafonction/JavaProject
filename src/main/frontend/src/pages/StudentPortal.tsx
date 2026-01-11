import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, CardActions, Button, Chip, Avatar,
  Paper, Tabs, Tab, Divider, CircularProgress, Alert, IconButton, List, ListItem,
  ListItemIcon, ListItemText, ListItemSecondaryAction, Accordion, AccordionSummary,
  AccordionDetails, LinearProgress, Badge, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Snackbar
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import ScheduleIcon from '@mui/icons-material/Schedule';
import GradeIcon from '@mui/icons-material/Grade';
import DownloadIcon from '@mui/icons-material/Download';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PlayCircleIcon from '@mui/icons-material/PlayCircle';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DescriptionIcon from '@mui/icons-material/Description';
import LinkIcon from '@mui/icons-material/Link';
import SchoolIcon from '@mui/icons-material/School';
import PersonIcon from '@mui/icons-material/Person';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SaveIcon from '@mui/icons-material/Save';
import LockIcon from '@mui/icons-material/Lock';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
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

const StudentPortal: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [portalData, setPortalData] = useState<any>(null);
  const [noStudentId, setNoStudentId] = useState(false);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Profile editing state
  const [profileEdit, setProfileEdit] = useState({ nom: '', prenom: '', email: '', competencesEventuelles: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  // For demo, using a mock student ID - in real app, get from auth context
  const studentId = localStorage.getItem('studentId') || '';

  useEffect(() => {
    const fetchData = async () => {
      if (!studentId) {
        setLoading(false);
        setNoStudentId(true);
        return;
      }
      try {
        setLoading(true);
        const response = await apiClient.get(`/portal/student/${studentId}`);
        if (response.data.success) {
          const data = response.data.data;
          console.log('Student portal data:', data);
          console.log('Modules:', data?.modules?.length || 0);
          console.log('Schedules:', data?.schedules?.length || 0);
          setPortalData(data);
          
          // Fetch assignments for all modules
          if (data?.modules) {
            const allAssignments: any[] = [];
            for (const moduleData of data.modules) {
              if (moduleData.module?.id) {
                try {
                  const assignResponse = await apiClient.get(`/assignments/module/${moduleData.module.id}`);
                  if (assignResponse.data.success && assignResponse.data.data) {
                    allAssignments.push(...assignResponse.data.data);
                  }
                } catch (err) {
                  console.error('Error fetching assignments for module:', err);
                }
              }
            }
            setAssignments(allAssignments);
            
            // Fetch submissions
            try {
              const subResponse = await apiClient.get(`/assignments/submissions/student/${studentId}`);
              if (subResponse.data.success) {
                const submissionData = subResponse.data.data || [];
                console.log('Fetched submissions:', submissionData);
                console.log('Submissions with grades:', submissionData.filter((s: any) => s.grade !== null && s.grade !== undefined));
                setSubmissions(submissionData);
              }
            } catch (err) {
              console.error('Error fetching submissions:', err);
            }
          }
        }
      } catch (err: any) {
        console.error('Error fetching student portal data:', err);
        setError(err.response?.data?.message || 'Failed to load portal data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [studentId]);

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // Initialize profile form when portal data loads
  useEffect(() => {
    if (portalData?.student) {
      setProfileEdit({
        nom: portalData.student.nom || '',
        prenom: portalData.student.prenom || '',
        email: portalData.student.email || '',
        competencesEventuelles: portalData.student.competencesEventuelles || ''
      });
    }
  }, [portalData]);

  const handleProfileUpdate = async () => {
    try {
      await apiClient.put(`/auth/profile/student/${studentId}`, profileEdit);
      setSnackbar({ open: true, message: 'Profile updated successfully!', severity: 'success' });
      setProfileDialogOpen(false);
      // Refresh portal data
      const response = await apiClient.get(`/portal/student/${studentId}`);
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

  const handleDownloadTranscript = async () => {
    try {
      const response = await fetch(`/api/v1/export/transcript/${studentId}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token') || ''}` }
      });
      if (response.ok) {
        const html = await response.text();
        const blob = new Blob([html], { type: 'text/html' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transcript_${portalData?.student?.prenom || 'student'}_${portalData?.student?.nom || ''}.html`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        setSnackbar({ open: true, message: 'Transcript downloaded!', severity: 'success' });
      }
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to download transcript', severity: 'error' });
    }
  };

  const handleFileSubmit = async () => {
    if (!selectedFile || !selectedAssignment) return;
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      await apiClient.post(`/assignments/submissions/assignment/${selectedAssignment.id}/student/${studentId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setSnackbar({ open: true, message: 'Assignment submitted successfully!', severity: 'success' });
      setSubmitDialogOpen(false);
      setSelectedFile(null);
      // Refresh submissions
      const subResponse = await apiClient.get(`/assignments/submissions/student/${studentId}`);
      if (subResponse.data.success) setSubmissions(subResponse.data.data || []);
    } catch (err: any) {
      setSnackbar({ open: true, message: err.response?.data?.message || 'Failed to submit assignment', severity: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', gap: 2 }}>
          <CircularProgress size={60} sx={{ color: '#6366F1' }} />
          <Typography sx={{ color: '#64748B' }}>Loading your courses...</Typography>
        </Box>
      </Layout>
    );
  }

  if (noStudentId) {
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
          <SchoolIcon sx={{ fontSize: 120, color: '#E2E8F0' }} />
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#1E293B' }}>
            Student Portal
          </Typography>
          <Typography sx={{ color: '#64748B', textAlign: 'center', maxWidth: 400 }}>
            To access the student portal, please log in as a student first. 
            Go to the Students management page to create a student, then use their ID to access this portal.
          </Typography>
          <Alert severity="info" sx={{ maxWidth: 500 }}>
            <Typography variant="body2">
              <strong>Demo Mode:</strong> To test, add a student ID to localStorage:
              <br />
              <code style={{ fontSize: '0.75rem' }}>localStorage.setItem('studentId', 'YOUR_STUDENT_ID')</code>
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
        background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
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
              background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #A855F7 100%)',
              color: 'white',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <Box sx={{ position: 'absolute', right: -50, top: -50, opacity: 0.1 }}>
              <SchoolIcon sx={{ fontSize: 300 }} />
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
                  <PersonIcon sx={{ fontSize: 40 }} />
                </Avatar>
              </Grid>
              <Grid item xs>
                <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
                  Welcome back, {portalData?.student?.prenom || 'Student'}! 👋
                </Typography>
                <Typography variant="h6" sx={{ opacity: 0.9 }}>
                  {portalData?.filiere?.nom || 'Your Filière'} • Year {portalData?.student?.niveau || 1} • {portalData?.student?.groupe || 'Your Group'}
                </Typography>
              </Grid>
              <Grid item>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="h3" sx={{ fontWeight: 800 }}>
                    {portalData?.modules?.length || 0}
                  </Typography>
                  <Typography sx={{ opacity: 0.9 }}>Active Courses</Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </motion.div>

        {/* Quick Stats */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {[
            { label: 'Courses', value: portalData?.modules?.length || 0, icon: <MenuBookIcon />, color: '#6366F1' },
            { label: 'Schedules', value: portalData?.schedules?.length || 0, icon: <ScheduleIcon />, color: '#10B981' },
            { label: 'Evaluations', value: portalData?.evaluations?.length || 0, icon: <GradeIcon />, color: '#F59E0B' },
            { label: 'Resources', value: portalData?.modules?.reduce((acc: number, m: any) => acc + (m.resources?.length || 0), 0) || 0, icon: <DescriptionIcon />, color: '#EF4444' },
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
                    '& .Mui-selected': { color: '#6366F1' },
                    '& .MuiTabs-indicator': { bgcolor: '#6366F1', height: 3, borderRadius: '3px 3px 0 0' }
                  }}
                >
                  <Tab icon={<MenuBookIcon />} label="My Courses" iconPosition="start" />
                  <Tab icon={<AssignmentIcon />} label="Assignments" iconPosition="start" />
                  <Tab icon={<ScheduleIcon />} label="Schedule" iconPosition="start" />
                  <Tab icon={<GradeIcon />} label="Grades" iconPosition="start" />
                  <Tab icon={<PersonIcon />} label="Profile" iconPosition="start" />
                </Tabs>
              </Paper>

        {/* Courses Tab */}
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            {(portalData?.modules || []).map((moduleData: any, index: number) => (
              <Grid item xs={12} md={6} key={moduleData.module?.id || index}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <Card
                    sx={{
                      borderRadius: 4,
                      overflow: 'hidden',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                      '&:hover': { boxShadow: '0 8px 40px rgba(99,102,241,0.15)' }
                    }}
                  >
                    <Box sx={{
                      height: 8,
                      background: `linear-gradient(90deg, #6366F1, #A855F7)`
                    }} />
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E293B', mb: 0.5 }}>
                            {moduleData.module?.nom || 'Module'}
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#64748B' }}>
                            Semester {moduleData.module?.semestre || '-'} • {moduleData.module?.volumeHoraire || 0}h
                          </Typography>
                        </Box>
                        <Chip
                          label={moduleData.module?.statut || 'Active'}
                          size="small"
                          sx={{
                            bgcolor: '#E0E7FF',
                            color: '#4338CA',
                            fontWeight: 600
                          }}
                        />
                      </Box>
                      
                      {moduleData.teacher && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2, p: 1.5, bgcolor: '#F8FAFC', borderRadius: 2 }}>
                          <Avatar sx={{ width: 32, height: 32, bgcolor: '#6366F1' }}>
                            {moduleData.teacher?.prenom?.[0] || 'T'}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>
                              {moduleData.teacher?.prenom} {moduleData.teacher?.nom}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#64748B' }}>
                              {moduleData.teacher?.specialite || 'Instructor'}
                            </Typography>
                          </Box>
                        </Box>
                      )}

                      {/* Resources */}
                      <Typography variant="subtitle2" sx={{ color: '#64748B', mb: 1, fontWeight: 600 }}>
                        Course Resources ({moduleData.resources?.length || 0})
                      </Typography>
                      <List dense sx={{ bgcolor: '#F8FAFC', borderRadius: 2, p: 1 }}>
                        {(moduleData.resources || []).slice(0, 3).map((resource: any, i: number) => (
                          <ListItem key={resource.id || i} sx={{ borderRadius: 1.5, '&:hover': { bgcolor: 'white' } }}>
                            <ListItemIcon sx={{ minWidth: 40 }}>
                              {getResourceIcon(resource.resourceType)}
                            </ListItemIcon>
                            <ListItemText
                              primary={resource.title}
                              secondary={resource.resourceType}
                              primaryTypographyProps={{ fontWeight: 500, fontSize: '0.875rem' }}
                              secondaryTypographyProps={{ fontSize: '0.75rem' }}
                            />
                            <ListItemSecondaryAction>
                              <IconButton 
                                size="small" 
                                sx={{ color: '#6366F1' }}
                                onClick={async () => {
                                  if (resource.fileUrl) {
                                    try {
                                      // Construct full URL if relative
                                      let downloadUrl = resource.fileUrl;
                                      if (!downloadUrl.startsWith('http')) {
                                        downloadUrl = `${window.location.origin}${downloadUrl}`;
                                      }
                                      
                                      // Use fetch to download with proper headers
                                      const response = await fetch(downloadUrl, {
                                        method: 'GET',
                                        headers: {
                                          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
                                        }
                                      });
                                      
                                      if (response.ok) {
                                        const blob = await response.blob();
                                        const url = window.URL.createObjectURL(blob);
                                        const a = document.createElement('a');
                                        a.href = url;
                                        a.download = resource.fileName || resource.title || 'download';
                                        document.body.appendChild(a);
                                        a.click();
                                        window.URL.revokeObjectURL(url);
                                        document.body.removeChild(a);
                                      } else {
                                        console.error('Failed to download file:', response.statusText);
                                      }
                                    } catch (error) {
                                      console.error('Error downloading file:', error);
                                    }
                                  }
                                }}
                              >
                                <DownloadIcon fontSize="small" />
                              </IconButton>
                            </ListItemSecondaryAction>
                          </ListItem>
                        ))}
                        {(moduleData.resources?.length || 0) === 0 && (
                          <Typography variant="body2" sx={{ color: '#94A3B8', textAlign: 'center', py: 2 }}>
                            No resources available yet
                          </Typography>
                        )}
                      </List>
                    </CardContent>
                    <CardActions sx={{ px: 3, pb: 3 }}>
                      <Button
                        fullWidth
                        variant="contained"
                        sx={{
                          bgcolor: '#6366F1',
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 600,
                          '&:hover': { bgcolor: '#4F46E5' }
                        }}
                      >
                        View All Resources
                      </Button>
                    </CardActions>
                  </Card>
                </motion.div>
              </Grid>
            ))}
            {(portalData?.modules?.length || 0) === 0 && (
              <Grid item xs={12}>
                <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
                  <MenuBookIcon sx={{ fontSize: 64, color: '#E2E8F0', mb: 2 }} />
                  <Typography variant="h6" sx={{ color: '#64748B' }}>No courses found</Typography>
                  <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                    You haven't been enrolled in any courses yet
                  </Typography>
                </Paper>
              </Grid>
            )}
          </Grid>
        </TabPanel>

        {/* Assignments Tab */}
        <TabPanel value={tabValue} index={1}>
          <Grid container spacing={3}>
            {assignments.map((assignment, index) => {
              // Find submission for this assignment
              const submission = submissions.find(s => {
                const submissionAssignmentId = s.assignment?.id || s.assignmentId;
                return submissionAssignmentId === assignment.id;
              });
              const isOverdue = new Date(assignment.dueDate) < new Date();
              const isSubmitted = submission !== undefined;
              // Check for grade - it can be 0 which is falsy, so explicitly check for null/undefined
              const isGraded = isSubmitted && submission.grade !== null && submission.grade !== undefined;
              
              return (
                <Grid item xs={12} md={6} key={assignment.id || index}>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                  >
                    <Card
                      sx={{
                        borderRadius: 4,
                        overflow: 'hidden',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                        border: isOverdue && !isSubmitted ? '2px solid #EF4444' : 'none',
                        '&:hover': { boxShadow: '0 8px 40px rgba(99,102,241,0.15)' }
                      }}
                    >
                      <Box sx={{
                        height: 8,
                        background: isSubmitted ? 'linear-gradient(90deg, #10B981, #34D399)' : 
                                   isOverdue ? 'linear-gradient(90deg, #EF4444, #F87171)' :
                                   'linear-gradient(90deg, #6366F1, #A855F7)'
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
                            label={isGraded ? 'Graded' : isSubmitted ? 'Submitted' : isOverdue ? 'Overdue' : 'Pending'}
                            size="small"
                            sx={{
                              bgcolor: isGraded ? '#DBEAFE' : isSubmitted ? '#D1FAE5' : isOverdue ? '#FEE2E2' : '#E0E7FF',
                              color: isGraded ? '#1E40AF' : isSubmitted ? '#065F46' : isOverdue ? '#991B1B' : '#4338CA',
                              fontWeight: 600
                            }}
                          />
                        </Box>

                        <Typography variant="body2" sx={{ color: '#64748B', mb: 2 }}>
                          {assignment.description}
                        </Typography>

                        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <ScheduleIcon sx={{ fontSize: 16, color: '#64748B' }} />
                            <Typography variant="caption" sx={{ color: '#64748B' }}>
                              Due: {new Date(assignment.dueDate).toLocaleString()}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <GradeIcon sx={{ fontSize: 16, color: '#64748B' }} />
                            <Typography variant="caption" sx={{ color: '#64748B' }}>
                              {assignment.maxPoints} pts
                            </Typography>
                          </Box>
                        </Box>

                        {isSubmitted && submission && (
                          <Box sx={{ p: 2, bgcolor: isGraded ? '#EFF6FF' : '#F0FDF4', borderRadius: 2, mb: 2, border: isGraded ? '2px solid #3B82F6' : 'none' }}>
                            <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: isGraded ? '#1E40AF' : '#065F46' }}>
                              {isGraded ? '✓ Graded Submission' : 'Your Submission:'}
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#64748B', mb: 1 }}>
                              File: {submission.submittedFileName || submission.fileName || 'Submitted file'}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#64748B' }}>
                              Submitted: {new Date(submission.submissionDate).toLocaleString()}
                            </Typography>
                            {isGraded && (
                              <Box sx={{ mt: 2, p: 2, bgcolor: 'white', borderRadius: 2 }}>
                                <Typography variant="h5" sx={{ fontWeight: 800, color: '#3B82F6', mb: 1 }}>
                                  {submission.grade} / {assignment.maxPoints} pts
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#64748B' }}>
                                  ({((submission.grade / assignment.maxPoints) * 100).toFixed(1)}%)
                                </Typography>
                                {submission.feedback && (
                                  <Box sx={{ mt: 2, p: 2, bgcolor: '#F8FAFC', borderRadius: 1, borderLeft: '4px solid #3B82F6' }}>
                                    <Typography variant="caption" sx={{ fontWeight: 600, color: '#64748B' }}>Teacher Feedback:</Typography>
                                    <Typography variant="body2" sx={{ color: '#1E293B', mt: 0.5 }}>
                                      {submission.feedback}
                                    </Typography>
                                  </Box>
                                )}
                                {submission.gradedDate && (
                                  <Typography variant="caption" sx={{ color: '#94A3B8', mt: 1, display: 'block' }}>
                                    Graded on: {new Date(submission.gradedDate).toLocaleString()}
                                  </Typography>
                                )}
                              </Box>
                            )}
                          </Box>
                        )}
                      </CardContent>
                      <CardActions sx={{ px: 3, pb: 3 }}>
                        {!isSubmitted ? (
                          <Button
                            fullWidth
                            variant="contained"
                            startIcon={<CloudUploadIcon />}
                            onClick={() => {
                              setSelectedAssignment(assignment);
                              setSubmitDialogOpen(true);
                            }}
                            disabled={isOverdue}
                            sx={{
                              bgcolor: '#6366F1',
                              borderRadius: 2,
                              textTransform: 'none',
                              fontWeight: 600,
                              '&:hover': { bgcolor: '#4F46E5' },
                              '&:disabled': { bgcolor: '#94A3B8' }
                            }}
                          >
                            {isOverdue ? 'Overdue' : 'Submit Assignment'}
                          </Button>
                        ) : (
                          <Button
                            fullWidth
                            variant="outlined"
                            startIcon={<CheckCircleIcon />}
                            onClick={() => {
                              setSelectedAssignment(assignment);
                              setSubmitDialogOpen(true);
                            }}
                            sx={{
                              borderRadius: 2,
                              textTransform: 'none',
                              fontWeight: 600
                            }}
                          >
                            Resubmit
                          </Button>
                        )}
                      </CardActions>
                    </Card>
                  </motion.div>
                </Grid>
              );
            })}
            {assignments.length === 0 && (
              <Grid item xs={12}>
                <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
                  <AssignmentIcon sx={{ fontSize: 64, color: '#E2E8F0', mb: 2 }} />
                  <Typography variant="h6" sx={{ color: '#64748B' }}>No assignments</Typography>
                  <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                    You don't have any assignments yet
                  </Typography>
                </Paper>
              </Grid>
            )}
          </Grid>
        </TabPanel>

        {/* Schedule Tab - Calendar View */}
        <TabPanel value={tabValue} index={2}>
          <Grid container spacing={3}>
            {/* Weekly Calendar */}
            <Grid item xs={12}>
              <Paper sx={{ borderRadius: 3, p: 3, mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CalendarTodayIcon sx={{ color: '#6366F1' }} /> Weekly Schedule
                </Typography>
                
                {/* Calendar Grid - Using French day names from backend */}
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1 }}>
                  {['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'].map(day => (
                    <Box key={day} sx={{ 
                      p: 1, 
                      bgcolor: '#F1F5F9', 
                      borderRadius: 2, 
                      textAlign: 'center',
                      fontWeight: 700,
                      color: '#475569',
                      fontSize: '0.75rem'
                    }}>
                      {day.slice(0, 3)}
                    </Box>
                  ))}
                  
                  {['LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI', 'SAMEDI', 'DIMANCHE'].map(day => {
                    const daySchedules = (portalData?.schedules || []).filter(
                      (s: any) => s.jourSemaine?.toUpperCase() === day
                    );
                    return (
                      <Box key={day} sx={{ 
                        minHeight: 120, 
                        bgcolor: '#FAFAFA', 
                        borderRadius: 2, 
                        p: 1,
                        border: '1px solid #E2E8F0'
                      }}>
                        {daySchedules.length === 0 ? (
                          <Typography variant="caption" sx={{ color: '#CBD5E1' }}>-</Typography>
                        ) : (
                          daySchedules.map((s: any, idx: number) => (
                            <Box key={idx} sx={{ 
                              mb: 1, 
                              p: 1, 
                              borderRadius: 1, 
                              bgcolor: s.typeSeance === 'TP' ? '#DCFCE7' : 
                                       s.typeSeance === 'TD' ? '#FEF3C7' : 
                                       s.typeSeance === 'EXAMEN' ? '#FEE2E2' : '#DBEAFE',
                              borderLeft: `3px solid ${
                                s.typeSeance === 'TP' ? '#22C55E' : 
                                s.typeSeance === 'TD' ? '#F59E0B' : 
                                s.typeSeance === 'EXAMEN' ? '#EF4444' : '#3B82F6'
                              }`
                            }}>
                              <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', fontSize: '0.65rem' }}>
                                {s.heureDebut?.slice(0,5)} - {s.heureFin?.slice(0,5)}
                              </Typography>
                              <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', color: '#1E293B', fontSize: '0.7rem' }}>
                                {s.module?.nom?.slice(0, 15) || 'Module'}
                              </Typography>
                              <Typography variant="caption" sx={{ color: '#64748B', fontSize: '0.6rem' }}>
                                {s.salle?.nomSalle || 'Room'} • {s.typeSeance || 'COURS'}
                              </Typography>
                            </Box>
                          ))
                        )}
                      </Box>
                    );
                  })}
                </Box>
                
                {/* Legend */}
                <Box sx={{ display: 'flex', gap: 3, mt: 3, justifyContent: 'center', flexWrap: 'wrap' }}>
                  {[
                    { label: 'Lecture', color: '#3B82F6' },
                    { label: 'TD', color: '#F59E0B' },
                    { label: 'TP', color: '#22C55E' },
                    { label: 'Exam', color: '#EF4444' }
                  ].map(item => (
                    <Box key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 12, height: 12, borderRadius: 1, bgcolor: item.color }} />
                      <Typography variant="caption">{item.label}</Typography>
                    </Box>
                  ))}
                </Box>
              </Paper>
            </Grid>

            {/* Upcoming Deadlines */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ borderRadius: 3, p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AssignmentIcon sx={{ color: '#EF4444' }} /> Upcoming Deadlines
                </Typography>
                <List dense>
                  {assignments
                    .filter(a => new Date(a.dueDate) >= new Date())
                    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
                    .slice(0, 5)
                    .map((assignment, idx) => {
                      const daysLeft = Math.ceil((new Date(assignment.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                      const isUrgent = daysLeft <= 3;
                      return (
                        <ListItem key={idx} sx={{ 
                          borderRadius: 2, 
                          mb: 1, 
                          bgcolor: isUrgent ? '#FEF2F2' : '#F8FAFC',
                          border: isUrgent ? '1px solid #FECACA' : 'none'
                        }}>
                          <ListItemIcon>
                            <Avatar sx={{ 
                              width: 32, 
                              height: 32, 
                              bgcolor: isUrgent ? '#EF4444' : '#6366F1',
                              fontSize: '0.75rem'
                            }}>
                              {daysLeft}d
                            </Avatar>
                          </ListItemIcon>
                          <ListItemText 
                            primary={assignment.title}
                            secondary={`Due: ${new Date(assignment.dueDate).toLocaleDateString()} • ${assignment.module?.nom || 'Module'}`}
                            primaryTypographyProps={{ fontWeight: 600, fontSize: '0.875rem' }}
                            secondaryTypographyProps={{ fontSize: '0.75rem' }}
                          />
                          <Chip 
                            size="small" 
                            label={isUrgent ? 'Urgent' : `${daysLeft} days`}
                            sx={{ 
                              bgcolor: isUrgent ? '#FEE2E2' : '#E0E7FF',
                              color: isUrgent ? '#991B1B' : '#4338CA',
                              fontWeight: 600,
                              fontSize: '0.65rem'
                            }}
                          />
                        </ListItem>
                      );
                    })}
                  {assignments.filter(a => new Date(a.dueDate) >= new Date()).length === 0 && (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <CheckCircleIcon sx={{ fontSize: 48, color: '#10B981', mb: 1 }} />
                      <Typography variant="body2" sx={{ color: '#64748B' }}>No upcoming deadlines!</Typography>
                    </Box>
                  )}
                </List>
              </Paper>
            </Grid>

            {/* Today's Schedule */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ borderRadius: 3, p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ScheduleIcon sx={{ color: '#10B981' }} /> Today's Schedule
                </Typography>
                {(() => {
                  // French day names to match backend
                  const days = ['DIMANCHE', 'LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI', 'SAMEDI'];
                  const today = days[new Date().getDay()];
                  const todaySchedules = (portalData?.schedules || []).filter(
                    (s: any) => s.jourSemaine?.toUpperCase() === today
                  ).sort((a: any, b: any) => (a.heureDebut || '').localeCompare(b.heureDebut || ''));
                  
                  if (todaySchedules.length === 0) {
                    return (
                      <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography variant="body2" sx={{ color: '#64748B' }}>No classes scheduled for today</Typography>
                      </Box>
                    );
                  }
                  
                  return todaySchedules.map((s: any, idx: number) => (
                    <Card key={idx} variant="outlined" sx={{ mb: 2, borderRadius: 2, borderLeft: '4px solid #10B981' }}>
                      <CardContent sx={{ py: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>{s.module?.nom || 'Module'}</Typography>
                            <Typography variant="body2" sx={{ color: '#64748B' }}>
                              {s.heureDebut?.slice(0,5)} - {s.heureFin?.slice(0,5)} • {s.salle?.nomSalle || 'TBD'}
                            </Typography>
                          </Box>
                          <Chip 
                            label={s.typeSeance || 'COURS'} 
                            size="small"
                            sx={{ 
                              bgcolor: s.typeSeance === 'TP' ? '#DCFCE7' : 
                                       s.typeSeance === 'TD' ? '#FEF3C7' : '#DBEAFE',
                              color: s.typeSeance === 'TP' ? '#166534' : 
                                     s.typeSeance === 'TD' ? '#92400E' : '#1E40AF',
                              fontWeight: 600
                            }}
                          />
                        </Box>
                      </CardContent>
                    </Card>
                  ));
                })()}
              </Paper>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Grades Tab */}
        <TabPanel value={tabValue} index={3}>
          <Paper sx={{ borderRadius: 3, p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>My Grades</Typography>
              <Button
                variant="contained"
                startIcon={<ReceiptLongIcon />}
                onClick={handleDownloadTranscript}
                sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
              >
                Download Transcript
              </Button>
            </Box>
            {(portalData?.evaluations?.length || 0) === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <GradeIcon sx={{ fontSize: 64, color: '#E2E8F0', mb: 2 }} />
                <Typography sx={{ color: '#64748B' }}>No evaluations yet</Typography>
              </Box>
            ) : (
              portalData?.evaluations?.map((evaluation: any, i: number) => (
                <Card key={evaluation.id || i} variant="outlined" sx={{ mb: 2, borderRadius: 2 }}>
                  <CardContent>
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} md={4}>
                        <Typography variant="h6">{evaluation.module?.nom || 'Module'}</Typography>
                      </Grid>
                      <Grid item xs={6} md={2}>
                        <Typography variant="caption" sx={{ color: '#64748B' }}>TP</Typography>
                        <Typography variant="h6">{evaluation.noteTp || '-'}</Typography>
                      </Grid>
                      <Grid item xs={6} md={2}>
                        <Typography variant="caption" sx={{ color: '#64748B' }}>DS</Typography>
                        <Typography variant="h6">{evaluation.noteDs || '-'}</Typography>
                      </Grid>
                      <Grid item xs={6} md={2}>
                        <Typography variant="caption" sx={{ color: '#64748B' }}>Project</Typography>
                        <Typography variant="h6">{evaluation.noteProjet || '-'}</Typography>
                      </Grid>
                      <Grid item xs={6} md={2}>
                        <Typography variant="caption" sx={{ color: '#64748B' }}>Final</Typography>
                        <Typography variant="h4" sx={{ fontWeight: 800, color: '#10B981' }}>
                          {evaluation.noteFinale?.toFixed(2) || '-'}
                        </Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              ))
            )}
          </Paper>
        </TabPanel>

        {/* Profile Tab */}
        <TabPanel value={tabValue} index={4}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ borderRadius: 3, p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PersonIcon sx={{ color: '#6366F1' }} /> Personal Information
                </Typography>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Full Name</Typography>
                  <Typography variant="h6">{portalData?.student?.prenom} {portalData?.student?.nom}</Typography>
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Email</Typography>
                  <Typography>{portalData?.student?.email}</Typography>
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Program</Typography>
                  <Typography>{portalData?.filiere?.nom || 'N/A'}</Typography>
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Year / Group</Typography>
                  <Typography>Year {portalData?.student?.niveau || 1} / {portalData?.student?.groupe || 'N/A'}</Typography>
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Status</Typography>
                  <Chip label={portalData?.student?.statut || 'ACTIF'} color="success" size="small" />
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Date Enrolled</Typography>
                  <Typography>{portalData?.student?.dateInscription ? new Date(portalData.student.dateInscription).toLocaleDateString() : 'N/A'}</Typography>
                </Box>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={() => setProfileDialogOpen(true)}
                  sx={{ mr: 2, bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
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
                  <TrendingUpIcon sx={{ color: '#10B981' }} /> Academic Summary
                </Typography>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Total Modules</Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: '#6366F1' }}>{portalData?.modules?.length || 0}</Typography>
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Completed Evaluations</Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: '#10B981' }}>{portalData?.evaluations?.length || 0}</Typography>
                </Box>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ color: '#64748B', mb: 0.5 }}>Average Grade</Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: '#F59E0B' }}>
                    {portalData?.evaluations?.length > 0 
                      ? (portalData.evaluations.reduce((acc: number, e: any) => acc + (e.noteFinale || 0), 0) / portalData.evaluations.length).toFixed(2)
                      : 'N/A'}
                  </Typography>
                </Box>
                <Divider sx={{ my: 3 }} />
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<ReceiptLongIcon />}
                  onClick={handleDownloadTranscript}
                  sx={{ bgcolor: '#10B981', '&:hover': { bgcolor: '#059669' } }}
                >
                  Download Official Transcript
                </Button>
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
                  label="Skills (JSON format)"
                  multiline
                  rows={3}
                  value={profileEdit.competencesEventuelles}
                  onChange={(e) => setProfileEdit({ ...profileEdit, competencesEventuelles: e.target.value })}
                  helperText='e.g. ["Python", "Java", "Machine Learning"]'
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setProfileDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleProfileUpdate} variant="contained" sx={{ bgcolor: '#6366F1' }}>Save Changes</Button>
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
            <Button onClick={handlePasswordChange} variant="contained" sx={{ bgcolor: '#6366F1' }}>Change Password</Button>
          </DialogActions>
        </Dialog>

        {/* Assignment Submit Dialog */}
        <Dialog open={submitDialogOpen} onClose={() => setSubmitDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Submit Assignment: {selectedAssignment?.title}</DialogTitle>
          <DialogContent>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" sx={{ mb: 2, color: '#64748B' }}>
                {selectedAssignment?.description}
              </Typography>
              <Typography variant="body2" sx={{ mb: 2 }}>
                <strong>Due:</strong> {selectedAssignment?.dueDate && new Date(selectedAssignment.dueDate).toLocaleString()}
              </Typography>
              <Button
                variant="outlined"
                component="label"
                fullWidth
                startIcon={<CloudUploadIcon />}
                sx={{ py: 2, borderStyle: 'dashed' }}
              >
                {selectedFile ? selectedFile.name : 'Choose File'}
                <input
                  type="file"
                  hidden
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
              </Button>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => { setSubmitDialogOpen(false); setSelectedFile(null); }}>Cancel</Button>
            <Button 
              onClick={handleFileSubmit} 
              variant="contained" 
              disabled={!selectedFile || submitting}
              sx={{ bgcolor: '#6366F1' }}
            >
              {submitting ? <CircularProgress size={20} /> : 'Submit'}
            </Button>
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

export default StudentPortal;
