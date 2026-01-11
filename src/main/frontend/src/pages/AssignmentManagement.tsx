import React, { useState, useEffect } from 'react';
import { 
  Box, Typography, Grid, Card, CardContent, CardActions, Button, Chip, Avatar,
  Paper, Tabs, Tab, Divider, CircularProgress, Alert, IconButton, List, ListItem,
  ListItemIcon, ListItemText, ListItemSecondaryAction, TextField, Dialog, DialogTitle,
  DialogContent, DialogActions, Select, MenuItem, FormControl, InputLabel, Fab,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Rating
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import AssignmentIcon from '@mui/icons-material/Assignment';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DownloadIcon from '@mui/icons-material/Download';
import GradeIcon from '@mui/icons-material/Grade';
import PersonIcon from '@mui/icons-material/Person';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ScheduleIcon from '@mui/icons-material/Schedule';
import apiClient from '../api/client';

interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  maxPoints: number;
  module: {
  id: string;
  nom: string;
  };
  createdBy: {
  id: string;
  nom: string;
    prenom: string;
  };
  isActive: boolean;
  allowsFileUpload: boolean;
  maxFileSizeMB: number;
}

interface Submission {
  id: string;
  student: {
  id: string;
  nom: string;
  prenom: string;
    email: string;
  };
  submittedFileName: string;
  submittedFileUrl: string;
  submissionDate: string;
  grade: number | null;
  feedback: string | null;
  status: string;
  isLate: boolean;
}

function TabPanel(props: { children?: React.ReactNode; index: number; value: number }) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const AssignmentManagement: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [gradeDialogOpen, setGradeDialogOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [modules, setModules] = useState<any[]>([]);
  
  const teacherId = localStorage.getItem('teacherId') || '';
  const storedRole = localStorage.getItem('role') || localStorage.getItem('userRole') || '';
  const userRole = storedRole.trim().toUpperCase();

  const [newAssignment, setNewAssignment] = useState({
    title: '',
    description: '',
    dueDate: '',
    maxPoints: 100,
    moduleId: '',
    allowsFileUpload: true,
    maxFileSizeMB: 10,
    allowedFileTypes: 'pdf,doc,docx,zip'
  });

  const [gradeData, setGradeData] = useState({
    grade: '',
    feedback: ''
  });

  useEffect(() => {
    // Admin can see all assignments, Teacher sees their own
    if (userRole === 'ADMIN') {
      fetchAllAssignments();
      fetchModules();
    } else if (userRole === 'ENSEIGNANT' && teacherId) {
      fetchAssignments();
      fetchModules();
    } else {
      setLoading(false);
    }
  }, [teacherId, userRole]);

  const fetchAllAssignments = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/assignments');
      const data = response.data?.data || response.data || [];
      setAssignments(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/assignments/teacher/${teacherId}`);
      if (response.data.success) {
        setAssignments(response.data.data || []);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  const fetchModules = async () => {
    try {
      const response = await apiClient.get('/modules');
      if (response.data.success) {
        setModules(response.data.data || []);
      }
    } catch (err: any) {
      console.error('Failed to load modules:', err);
    }
  };

  const fetchSubmissions = async (assignmentId: string) => {
    try {
      const response = await apiClient.get(`/assignments/submissions/assignment/${assignmentId}`);
      if (response.data.success) {
        setSubmissions(response.data.data || []);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load submissions');
    }
  };

  const handleCreateAssignment = async () => {
    try {
      const response = await apiClient.post(
        `/assignments/module/${newAssignment.moduleId}/teacher/${teacherId}`,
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
      if (response.data.success) {
        setCreateDialogOpen(false);
        setNewAssignment({
          title: '',
          description: '',
          dueDate: '',
          maxPoints: 100,
          moduleId: '',
          allowsFileUpload: true,
          maxFileSizeMB: 10,
          allowedFileTypes: 'pdf,doc,docx,zip'
        });
        fetchAssignments();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create assignment');
    }
  };

  const handleGradeSubmission = async () => {
    if (!selectedSubmission) return;
    try {
      const response = await apiClient.post(
        `/assignments/submissions/${selectedSubmission.id}/grade`,
        null,
        {
          params: {
            grade: parseFloat(gradeData.grade),
            feedback: gradeData.feedback,
            teacherId: teacherId
          }
        }
      );
      if (response.data.success) {
        setGradeDialogOpen(false);
        setGradeData({ grade: '', feedback: '' });
        if (selectedAssignment) {
          fetchSubmissions(selectedAssignment.id);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to grade submission');
    }
  };

  const handleViewSubmissions = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setTabValue(1);
    fetchSubmissions(assignment.id);
  };

  const handleOpenGradeDialog = (submission: Submission) => {
    setSelectedSubmission(submission);
    setGradeData({
      grade: submission.grade?.toString() || '',
      feedback: submission.feedback || ''
    });
    setGradeDialogOpen(true);
  };

  const handleDeleteAssignment = async (id: string) => {
    try {
      await apiClient.delete(`/assignments/${id}`);
      fetchAssignments();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete assignment');
    }
  };

  if (userRole !== 'ADMIN' && (userRole !== 'ENSEIGNANT' || !teacherId)) {
    return (
      <Layout>
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Alert severity="warning">You must be logged in as an admin or teacher to access this page.</Alert>
        </Box>
      </Layout>
    );
  }

  if (loading) {
    return (
      <Layout>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress />
        </Box>
      </Layout>
    );
  }

  return (
    <Layout>
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#1E293B' }}>
            Assignment Management
          </Typography>
          <Fab
              color="primary" 
            aria-label="add"
            onClick={() => setCreateDialogOpen(true)}
            sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
          >
            <AddIcon />
          </Fab>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Paper elevation={0} sx={{ borderRadius: 3, mb: 3, overflow: 'hidden' }}>
          <Tabs
            value={tabValue}
            onChange={(_, newValue) => setTabValue(newValue)}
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
            <Tab icon={<AssignmentIcon />} label="My Assignments" iconPosition="start" />
            <Tab icon={<GradeIcon />} label="Grade Submissions" iconPosition="start" />
          </Tabs>
        </Paper>

        {/* Assignments Tab */}
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            {assignments.map((assignment) => (
              <Grid item xs={12} md={6} key={assignment.id}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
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
                            {assignment.title}
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#64748B' }}>
                            {assignment.module?.nom || 'Module'}
                          </Typography>
                        </Box>
                        <Chip
                          label={assignment.isActive ? 'Active' : 'Inactive'}
                          size="small"
                          sx={{
                            bgcolor: assignment.isActive ? '#D1FAE5' : '#FEE2E2',
                            color: assignment.isActive ? '#065F46' : '#991B1B',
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
                            Due: {new Date(assignment.dueDate).toLocaleDateString()}
                          </Typography>
                      </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <GradeIcon sx={{ fontSize: 16, color: '#64748B' }} />
                          <Typography variant="caption" sx={{ color: '#64748B' }}>
                            Max: {assignment.maxPoints} pts
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
                    <CardActions sx={{ px: 3, pb: 3 }}>
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => handleViewSubmissions(assignment)}
                        sx={{ borderRadius: 2, textTransform: 'none', bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
                      >
                        View Submissions
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleDeleteAssignment(assignment.id)}
                        sx={{ borderRadius: 2, textTransform: 'none' }}
                      >
                        Delete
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
                    Create your first assignment to get started
                  </Typography>
              </Paper>
            </Grid>
          )}
        </Grid>
        </TabPanel>

        {/* Submissions Tab */}
        <TabPanel value={tabValue} index={1}>
          {selectedAssignment ? (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Submissions for: {selectedAssignment.title}
                </Typography>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setSelectedAssignment(null);
                    setSubmissions([]);
                  }}
                >
                  Back to Assignments
                </Button>
              </Box>

              <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold' }}>Student</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>File</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Submitted</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Grade</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {submissions.map((submission) => (
                      <TableRow key={submission.id}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar sx={{ width: 32, height: 32, bgcolor: '#6366F1' }}>
                              {submission.student?.prenom?.[0] || 'S'}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {submission.student?.prenom} {submission.student?.nom}
                              </Typography>
                              <Typography variant="caption" sx={{ color: '#64748B' }}>
                                {submission.student?.email}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          {submission.submittedFileName ? (
                            <Button
                              size="small"
                              startIcon={<DownloadIcon />}
                              onClick={() => {
                                if (submission.submittedFileUrl) {
                                  const downloadUrl = submission.submittedFileUrl.startsWith('http')
                                    ? submission.submittedFileUrl
                                    : `${window.location.origin}${submission.submittedFileUrl}`;
                                  window.open(downloadUrl, '_blank');
                                }
                              }}
                            >
                              {submission.submittedFileName}
                            </Button>
                          ) : (
                            <Typography variant="body2" sx={{ color: '#94A3B8' }}>No file</Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {new Date(submission.submissionDate).toLocaleString()}
                          </Typography>
                          {submission.isLate && (
                            <Chip
                              label="Late"
                              size="small"
                              sx={{ bgcolor: '#FEE2E2', color: '#991B1B', fontSize: '0.7rem', height: 20, mt: 0.5 }}
                            />
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={submission.status}
                            size="small"
                            sx={{
                              bgcolor: submission.status === 'GRADED' ? '#D1FAE5' : '#E0E7FF',
                              color: submission.status === 'GRADED' ? '#065F46' : '#4338CA',
                              fontWeight: 600
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          {submission.grade !== null ? (
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {submission.grade} / {selectedAssignment.maxPoints}
                            </Typography>
                          ) : (
                            <Typography variant="body2" sx={{ color: '#94A3B8' }}>Not graded</Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <IconButton
                            size="small"
                            onClick={() => handleOpenGradeDialog(submission)}
                            sx={{ color: '#6366F1' }}
                          >
                            <GradeIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {submissions.length === 0 && (
                  <Box sx={{ p: 4, textAlign: 'center' }}>
                    <PersonIcon sx={{ fontSize: 64, color: '#E2E8F0', mb: 2 }} />
                    <Typography variant="h6" sx={{ color: '#64748B' }}>No submissions yet</Typography>
                    <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                      Students haven't submitted their work for this assignment yet
                    </Typography>
                  </Box>
                )}
              </TableContainer>
            </Box>
          ) : (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <AssignmentIcon sx={{ fontSize: 64, color: '#E2E8F0', mb: 2 }} />
              <Typography variant="h6" sx={{ color: '#64748B' }}>Select an assignment</Typography>
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                Choose an assignment from the "My Assignments" tab to view and grade submissions
              </Typography>
            </Box>
          )}
        </TabPanel>

        {/* Create Assignment Dialog */}
        <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>Create New Assignment</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                label="Title"
                fullWidth
                required
                value={newAssignment.title}
                onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
              />
            <TextField 
                label="Description"
              fullWidth 
                multiline
                rows={4}
                value={newAssignment.description}
                onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
              />
              <FormControl fullWidth>
                <InputLabel>Module</InputLabel>
                <Select
                  value={newAssignment.moduleId}
                  label="Module"
                  onChange={(e) => setNewAssignment({ ...newAssignment, moduleId: e.target.value })}
                >
                  {modules.map((module) => (
                    <MenuItem key={module.id} value={module.id}>
                      {module.nom}
                </MenuItem>
              ))}
                </Select>
              </FormControl>
              <TextField
                label="Due Date"
                type="datetime-local"
                fullWidth
                required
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
                label="Max File Size (MB)"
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
                placeholder="pdf,doc,docx,zip"
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setCreateDialogOpen(false)} sx={{ textTransform: 'none' }}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleCreateAssignment}
              disabled={!newAssignment.title || !newAssignment.moduleId || !newAssignment.dueDate}
              sx={{
                bgcolor: '#6366F1',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { bgcolor: '#4F46E5' }
              }}
            >
              Create Assignment
            </Button>
          </DialogActions>
        </Dialog>

        {/* Grade Submission Dialog */}
        <Dialog open={gradeDialogOpen} onClose={() => setGradeDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>
            Grade Submission - {selectedSubmission?.student?.prenom} {selectedSubmission?.student?.nom}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                label="Grade"
                type="number"
                fullWidth
                required
                value={gradeData.grade}
                onChange={(e) => setGradeData({ ...gradeData, grade: e.target.value })}
                inputProps={{ min: 0, max: selectedAssignment?.maxPoints || 100 }}
                helperText={`Out of ${selectedAssignment?.maxPoints || 100} points`}
              />
            <TextField 
                label="Feedback"
              fullWidth 
                multiline
                rows={4}
                value={gradeData.feedback}
                onChange={(e) => setGradeData({ ...gradeData, feedback: e.target.value })}
                placeholder="Provide feedback to the student..."
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setGradeDialogOpen(false)} sx={{ textTransform: 'none' }}>
              Cancel
            </Button>
            <Button 
              variant="contained" 
              onClick={handleGradeSubmission}
              disabled={!gradeData.grade}
              sx={{
                bgcolor: '#6366F1',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { bgcolor: '#4F46E5' }
              }}
            >
              Submit Grade
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  );
};

export default AssignmentManagement;
