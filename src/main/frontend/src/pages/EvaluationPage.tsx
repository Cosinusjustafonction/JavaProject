import React, { useEffect, useState } from 'react';
import { 
  Typography, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Button, Box, TextField, Dialog, DialogTitle, 
  DialogContent, DialogActions, MenuItem, Alert, IconButton, Tooltip 
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import client from '../api/client';

interface Evaluation {
  id: string;
  etudiant: { id: string; nom: string; prenom: string };
  module: { id: string; nom: string };
  noteTp: number;
  noteDs: number;
  noteProjet: number;
  participation: number;
  noteFinale: number;
}

const EvaluationPage: React.FC = () => {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [modules, setModules] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingEvaluation, setEditingEvaluation] = useState<Evaluation | null>(null);
  const [formData, setFormData] = useState({
    studentId: '',
    moduleId: '',
    noteTp: 0,
    noteDs: 0,
    noteProjet: 0,
    participation: 0
  });

  // Get user role and teacher ID from localStorage
  const storedRole = localStorage.getItem('role') || localStorage.getItem('userRole') || 'ADMIN';
  const userRole = storedRole.trim().toUpperCase();
  const teacherId = localStorage.getItem('teacherId') || '';

  // Debug log
  console.log('EvaluationPage - Role:', userRole, '| TeacherId:', teacherId);

  useEffect(() => {
    fetchEvaluations();
    fetchInitialData();
  }, [userRole, teacherId]);

  const fetchEvaluations = async () => {
    try {
      const response = await client.get('/evaluations');
      // Handle wrapped API response
      let evalData = response.data?.data || response.data || [];
      evalData = Array.isArray(evalData) ? evalData : [];
      
      // For teachers, filter evaluations to only show their modules
      if (userRole === 'ENSEIGNANT' && teacherId) {
        // We'll filter after fetching modules
      }
      
      setEvaluations(evalData);
    } catch (error) {
      console.error('Error fetching evaluations:', error);
    }
  };

  const fetchInitialData = async () => {
    try {
      let studentsData: any[] = [];
      let modulesData: any[] = [];

      // For teachers, get their portal data to find their modules
      if (userRole === 'ENSEIGNANT' && teacherId) {
        try {
          console.log('Fetching teacher portal data for teacherId:', teacherId);
          const portalRes = await client.get(`/portal/teacher/${teacherId}`);
          console.log('Portal response:', portalRes.data);
          
          // Get modules from teacher's teachingModules (includes both affectations and responsible modules)
          const teachingModules = portalRes.data?.data?.teachingModules || [];
          console.log('Teaching modules:', teachingModules);
          let modulesFromPortal = teachingModules.map((tm: any) => tm.module).filter(Boolean);
          console.log('Modules from teachingModules:', modulesFromPortal);
          
          // Also get modules from teacher's assignments as backup
          try {
            const assignRes = await client.get(`/assignments/teacher/${teacherId}`);
            console.log('Assignments response:', assignRes.data);
            const assignments = assignRes.data?.data || [];
            const modulesFromAssignments = assignments.map((a: any) => a.module).filter(Boolean);
            console.log('Modules from assignments:', modulesFromAssignments);
            
            // Combine modules from both sources and remove duplicates
            const allModules = [...modulesFromPortal, ...modulesFromAssignments];
            const uniqueModuleIds = new Set();
            modulesData = allModules.filter((m: any) => {
              if (uniqueModuleIds.has(m.id)) return false;
              uniqueModuleIds.add(m.id);
              return true;
            });
          } catch (assignErr) {
            console.error('Error fetching assignments:', assignErr);
            modulesData = modulesFromPortal;
          }
          
          console.log('Final modules for teacher:', modulesData);
            
          // Get all students (teacher can grade any student in their modules)
          const allStudentsRes = await client.get('/students');
          const allStudents = allStudentsRes.data?.data || allStudentsRes.data || [];
          studentsData = Array.isArray(allStudents) ? allStudents : [];
        } catch (err) {
          console.error('Error fetching teacher data:', err);
        }
      } else {
        // Admin gets all data
        const [stdRes, modRes] = await Promise.all([
          client.get('/students'),
          client.get('/modules')
        ]);
        studentsData = stdRes.data?.data || stdRes.data || [];
        modulesData = modRes.data?.data || modRes.data || [];
      }
      
      setStudents(Array.isArray(studentsData) ? studentsData : []);
      setModules(Array.isArray(modulesData) ? modulesData : []);
      
      // Filter evaluations for teacher's modules
      if (userRole === 'ENSEIGNANT' && modulesData.length > 0) {
        const moduleIds = modulesData.map((m: any) => m.id);
        setEvaluations(prev => prev.filter(e => moduleIds.includes(e.module?.id)));
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleOpen = () => {
    setEditMode(false);
    setEditingEvaluation(null);
    setOpen(true);
  };

  const handleEdit = (evaluation: Evaluation) => {
    setEditMode(true);
    setEditingEvaluation(evaluation);
    setFormData({
      studentId: evaluation.etudiant?.id || '',
      moduleId: evaluation.module?.id || '',
      noteTp: evaluation.noteTp || 0,
      noteDs: evaluation.noteDs || 0,
      noteProjet: evaluation.noteProjet || 0,
      participation: evaluation.participation || 0
    });
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditMode(false);
    setEditingEvaluation(null);
    setFormData({ studentId: '', moduleId: '', noteTp: 0, noteDs: 0, noteProjet: 0, participation: 0 });
  };

  const handleChange = (e: React.ChangeEvent<any>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      // Backend expects etudiant and module objects
      const payload = {
        etudiant: { id: formData.studentId },
        module: { id: formData.moduleId },
        noteTp: formData.noteTp,
        noteDs: formData.noteDs,
        noteProjet: formData.noteProjet,
        participation: formData.participation
      };
      
      if (editMode && editingEvaluation) {
        await client.put(`/evaluations/${editingEvaluation.id}`, payload);
      } else {
        await client.post('/evaluations', payload);
      }
      
      fetchEvaluations();
      fetchInitialData(); // Refresh data including filtered evaluations
      handleClose();
    } catch (error) {
      console.error('Error saving evaluation:', error);
    }
  };

  return (
    <Layout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#0F3460' }}>
            Grades & Evaluations
          </Typography>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={handleOpen}
            sx={{ borderRadius: 2, px: 4, py: 1, fontWeight: 'bold', boxShadow: '0 4px 14px 0 rgba(0,118,255,0.39)' }}
          >
            Enter New Grades
          </Button>
        </Box>
        {userRole === 'ENSEIGNANT' && modules.length === 0 && (
          <Alert severity="info" sx={{ mb: 3 }}>
            You don't have any modules assigned. Please contact the administrator.
          </Alert>
        )}
        <TableContainer component={Paper} sx={{ borderRadius: 4, boxShadow: '0 10px 30px 0 rgba(0,0,0,0.05)' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f4f6f8' }}>
                <TableCell sx={{ fontWeight: 'bold' }}>Student</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Module</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>TP</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>DS</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Project</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Participation</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Final Grade</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <AnimatePresence>
                {evaluations.length > 0 ? (
                  evaluations.map((e) => (
                    <TableRow key={e.id} component={motion.tr} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <TableCell>{e.etudiant?.prenom} {e.etudiant?.nom}</TableCell>
                      <TableCell>{e.module?.nom}</TableCell>
                      <TableCell>{e.noteTp}</TableCell>
                      <TableCell>{e.noteDs}</TableCell>
                      <TableCell>{e.noteProjet}</TableCell>
                      <TableCell>{e.participation}</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', color: '#00D4FF' }}>
                        {e.noteFinale?.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Tooltip title="Edit Grades">
                          <IconButton 
                            size="small" 
                            onClick={() => handleEdit(e)}
                            sx={{ color: '#6366F1' }}
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} align="center">No evaluations found.</TableCell>
                  </TableRow>
                )}
              </AnimatePresence>
            </TableBody>
          </Table>
        </TableContainer>

        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
          <DialogTitle sx={{ fontWeight: 'bold', pt: 3 }}>
            {editMode ? 'Edit Grades' : 'Enter New Grades'}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr', gap: 2, mt: 1 }}>
              <TextField 
                name="studentId" 
                select 
                label="Student" 
                fullWidth 
                value={formData.studentId} 
                onChange={handleChange}
                disabled={editMode}
              >
                {students.map(s => <MenuItem key={s.id} value={s.id}>{s.prenom} {s.nom}</MenuItem>)}
              </TextField>
              <TextField 
                name="moduleId" 
                select 
                label="Module" 
                fullWidth 
                value={formData.moduleId} 
                onChange={handleChange}
                disabled={editMode}
              >
                {modules.map(m => <MenuItem key={m.id} value={m.id}>{m.nom}</MenuItem>)}
              </TextField>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <TextField name="noteTp" label="TP Grade" type="number" fullWidth value={formData.noteTp} onChange={handleChange} inputProps={{ min: 0, max: 20, step: 0.5 }} />
                <TextField name="noteDs" label="DS Grade" type="number" fullWidth value={formData.noteDs} onChange={handleChange} inputProps={{ min: 0, max: 20, step: 0.5 }} />
                <TextField name="noteProjet" label="Project Grade" type="number" fullWidth value={formData.noteProjet} onChange={handleChange} inputProps={{ min: 0, max: 20, step: 0.5 }} />
                <TextField name="participation" label="Participation" type="number" fullWidth value={formData.participation} onChange={handleChange} inputProps={{ min: 0, max: 20, step: 0.5 }} />
              </Box>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleClose}>Cancel</Button>
            <Button variant="contained" onClick={handleSubmit} sx={{ borderRadius: 2, px: 4 }}>
              {editMode ? 'Update Grades' : 'Save Grades'}
            </Button>
          </DialogActions>
        </Dialog>
      </motion.div>
    </Layout>
  );
};

export default EvaluationPage;
