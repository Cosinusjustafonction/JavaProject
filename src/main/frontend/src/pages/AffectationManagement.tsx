import React, { useEffect, useState } from 'react';
import { 
  Typography, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Button, Box, IconButton, Dialog, DialogTitle, 
  DialogContent, TextField, DialogActions, MenuItem, Chip, CircularProgress, Alert,
  Card, CardContent, Grid, Avatar
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import PersonIcon from '@mui/icons-material/Person';
import SchoolIcon from '@mui/icons-material/School';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import client from '../api/client';

interface Teacher {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  specialite: string;
}

interface Module {
  id: string;
  nom: string;
  filiere?: { id: string; nom: string };
}

interface Affectation {
  id: string;
  enseignant: Teacher;
  module: Module;
  groupeId: string;
  semestre: number;
  anneeAcademique: string;
  heuresAssignees: number;
  typeSeance: string;
  dateAffectation: string;
}

const AffectationManagement: React.FC = () => {
  const [affectations, setAffectations] = useState<Affectation[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [open, setOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    enseignantId: '',
    moduleId: '',
    groupeId: '',
    semestre: 1,
    anneeAcademique: '2025-2026',
    heuresAssignees: 30,
    typeSeance: 'COURS'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [affectationsRes, teachersRes, modulesRes] = await Promise.all([
        client.get('/affectations'),
        client.get('/teachers'),
        client.get('/modules')
      ]);
      const affectationsData = affectationsRes.data?.data || affectationsRes.data || [];
      const teachersData = teachersRes.data?.data || teachersRes.data || [];
      const modulesData = modulesRes.data?.data || modulesRes.data || [];
      setAffectations(Array.isArray(affectationsData) ? affectationsData : []);
      setTeachers(Array.isArray(teachersData) ? teachersData : []);
      setModules(Array.isArray(modulesData) ? modulesData : []);
      setError(null);
    } catch (err: any) {
      console.error('Error fetching data:', err);
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setEditingId(null);
    setFormData({
      enseignantId: '',
      moduleId: '',
      groupeId: '',
      semestre: 1,
      anneeAcademique: '2025-2026',
      heuresAssignees: 30,
      typeSeance: 'COURS'
    });
  };

  const handleEdit = (affectation: Affectation) => {
    setEditingId(affectation.id);
    setFormData({
      enseignantId: affectation.enseignant?.id || '',
      moduleId: affectation.module?.id || '',
      groupeId: affectation.groupeId || '',
      semestre: affectation.semestre || 1,
      anneeAcademique: affectation.anneeAcademique || '2025-2026',
      heuresAssignees: affectation.heuresAssignees || 30,
      typeSeance: affectation.typeSeance || 'COURS'
    });
    setOpen(true);
  };

  const handleChange = (e: React.ChangeEvent<any>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        enseignant: { id: formData.enseignantId },
        module: { id: formData.moduleId },
        groupeId: formData.groupeId,
        semestre: formData.semestre,
        anneeAcademique: formData.anneeAcademique,
        heuresAssignees: formData.heuresAssignees,
        typeSeance: formData.typeSeance
      };
      
      if (editingId) {
        await client.put(`/affectations/${editingId}`, payload);
      } else {
        await client.post('/affectations', payload);
      }
      fetchData();
      handleClose();
    } catch (err: any) {
      console.error('Error saving affectation:', err);
      setError(err.response?.data?.message || 'Failed to save assignment');
    }
  };

  const handleDeleteClick = (id: string) => {
    setDeleteId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await client.delete(`/affectations/${deleteId}`);
      fetchData();
      setDeleteDialogOpen(false);
      setDeleteId(null);
    } catch (err: any) {
      console.error('Error deleting affectation:', err);
      setError(err.response?.data?.message || 'Failed to delete assignment');
      setDeleteDialogOpen(false);
      setDeleteId(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setDeleteId(null);
  };

  const getSessionTypeColor = (type: string) => {
    switch (type) {
      case 'COURS': return 'primary';
      case 'TD': return 'success';
      case 'TP': return 'warning';
      default: return 'default';
    }
  };

  // Group affectations by teacher for summary view
  const teacherSummary = teachers.map(teacher => {
    const teacherAffectations = affectations.filter(a => a.enseignant?.id === teacher.id);
    const totalHours = teacherAffectations.reduce((sum, a) => sum + (a.heuresAssignees || 0), 0);
    return {
      teacher,
      affectations: teacherAffectations,
      totalHours,
      moduleCount: teacherAffectations.length
    };
  }).filter(t => t.moduleCount > 0);

  if (loading) {
    return (
      <Layout>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <CircularProgress />
        </Box>
      </Layout>
    );
  }

  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <AssignmentIndIcon sx={{ fontSize: 40, color: '#6366F1' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#0F3460' }}>
              Module Assignments
            </Typography>
          </Box>
          <Button 
            variant="contained" 
            startIcon={<AddIcon />}
            onClick={handleOpen}
            sx={{ bgcolor: '#6366F1', borderRadius: 3, px: 3, '&:hover': { bgcolor: '#4F46E5' } }}
          >
            Assign Module
          </Button>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError(null)}>{error}</Alert>}

        {/* Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {teacherSummary.slice(0, 4).map((item, index) => (
            <Grid item xs={12} sm={6} md={3} key={item.teacher.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Avatar sx={{ bgcolor: '#6366F1' }}>
                        <PersonIcon />
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600}>
                          {item.teacher.prenom} {item.teacher.nom}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.teacher.specialite}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="h5" fontWeight={700} color="#6366F1">
                          {item.moduleCount}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">Modules</Typography>
                      </Box>
                      <Box>
                        <Typography variant="h5" fontWeight={700} color="#10B981">
                          {item.totalHours}h
                        </Typography>
                        <Typography variant="caption" color="text.secondary">Hours</Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>

        {/* Affectations Table */}
        <TableContainer component={Paper} sx={{ borderRadius: 4, boxShadow: '0 10px 30px 0 rgba(0,0,0,0.05)' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f4f6f8' }}>
                <TableCell sx={{ fontWeight: 'bold' }}>Teacher</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Module</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Filière</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Group</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Semester</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Hours</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Type</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <AnimatePresence>
                {affectations.length > 0 ? (
                  affectations.map((aff) => (
                    <TableRow key={aff.id} component={motion.tr} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar sx={{ width: 32, height: 32, bgcolor: '#6366F1', fontSize: 14 }}>
                            {aff.enseignant?.prenom?.[0]}{aff.enseignant?.nom?.[0]}
                          </Avatar>
                          <Typography variant="body2">
                            {aff.enseignant?.prenom} {aff.enseignant?.nom}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <SchoolIcon sx={{ fontSize: 18, color: '#64748B' }} />
                          {aff.module?.nom}
                        </Box>
                      </TableCell>
                      <TableCell>
                        {aff.module?.filiere ? (
                          <Chip label={aff.module.filiere.nom} size="small" variant="outlined" />
                        ) : '-'}
                      </TableCell>
                      <TableCell>{aff.groupeId || '-'}</TableCell>
                      <TableCell>S{aff.semestre}</TableCell>
                      <TableCell>{aff.heuresAssignees}h</TableCell>
                      <TableCell>
                        <Chip 
                          label={aff.typeSeance} 
                          color={getSessionTypeColor(aff.typeSeance) as any}
                          size="small" 
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton color="primary" onClick={() => handleEdit(aff)} size="small">
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton color="error" onClick={() => handleDeleteClick(aff.id)} size="small">
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                      <SchoolIcon sx={{ fontSize: 48, color: '#E2E8F0', mb: 1 }} />
                      <Typography color="text.secondary">No module assignments found.</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Click "Assign Module" to assign modules to teachers.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </AnimatePresence>
            </TableBody>
          </Table>
        </TableContainer>

        {/* Create/Edit Dialog */}
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
          <DialogTitle sx={{ fontWeight: 'bold', pt: 3 }}>
            {editingId ? 'Edit Assignment' : 'Assign Module to Teacher'}
          </DialogTitle>
          <DialogContent>
            <TextField 
              name="enseignantId" 
              select 
              label="Teacher" 
              fullWidth 
              sx={{ mt: 2 }} 
              value={formData.enseignantId} 
              onChange={handleChange}
            >
              <MenuItem value="">-- Select Teacher --</MenuItem>
              {teachers.map(t => (
                <MenuItem key={t.id} value={t.id}>
                  {t.prenom} {t.nom} - {t.specialite}
                </MenuItem>
              ))}
            </TextField>
            <TextField 
              name="moduleId" 
              select 
              label="Module" 
              fullWidth 
              sx={{ mt: 2 }} 
              value={formData.moduleId} 
              onChange={handleChange}
            >
              <MenuItem value="">-- Select Module --</MenuItem>
              {modules.map(m => (
                <MenuItem key={m.id} value={m.id}>
                  {m.nom} {m.filiere ? `(${m.filiere.nom})` : ''}
                </MenuItem>
              ))}
            </TextField>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mt: 2 }}>
              <TextField 
                name="groupeId" 
                label="Group ID" 
                fullWidth 
                value={formData.groupeId} 
                onChange={handleChange}
                placeholder="e.g., G1, G2"
              />
              <TextField 
                name="semestre" 
                label="Semester" 
                type="number"
                fullWidth 
                value={formData.semestre} 
                onChange={handleChange}
                inputProps={{ min: 1, max: 2 }}
              />
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mt: 2 }}>
              <TextField 
                name="anneeAcademique" 
                label="Academic Year" 
                fullWidth 
                value={formData.anneeAcademique} 
                onChange={handleChange}
                placeholder="e.g., 2025-2026"
              />
              <TextField 
                name="heuresAssignees" 
                label="Assigned Hours" 
                type="number"
                fullWidth 
                value={formData.heuresAssignees} 
                onChange={handleChange}
              />
            </Box>
            <TextField 
              name="typeSeance" 
              select 
              label="Session Type" 
              fullWidth 
              sx={{ mt: 2 }} 
              value={formData.typeSeance} 
              onChange={handleChange}
            >
              <MenuItem value="COURS">Lecture (COURS)</MenuItem>
              <MenuItem value="TD">Tutorial (TD)</MenuItem>
              <MenuItem value="TP">Practical (TP)</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleClose}>Cancel</Button>
            <Button 
              variant="contained" 
              onClick={handleSubmit} 
              sx={{ borderRadius: 2, px: 4, bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
            >
              {editingId ? 'Update' : 'Assign'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
          <DialogTitle sx={{ fontWeight: 'bold', pt: 3 }}>Confirm Delete</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to remove this module assignment? This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleDeleteCancel}>Cancel</Button>
            <Button 
              variant="contained" 
              color="error"
              onClick={handleDeleteConfirm} 
              sx={{ borderRadius: 2, px: 4 }}
            >
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </motion.div>
    </Layout>
  );
};

export default AffectationManagement;
