import React, { useEffect, useState } from 'react';
import { 
  Typography, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Button, Box, IconButton, Chip, Dialog, 
  DialogTitle, DialogContent, TextField, DialogActions, MenuItem,
  CircularProgress, Alert
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import client from '../api/client';

interface Filiere {
  id: string;
  nom: string;
  description: string;
}

interface Teacher {
  id: string;
  nom: string;
  prenom: string;
  email: string;
}

interface Module {
  id: string;
  nom: string;
  filiere: Filiere | null;
  niveau: number;
  semestre: number;
  volumeHoraire: number;
  statut: string;
  competencesRequises: string;
  enseignantResponsable: Teacher | null;
}

const ModuleManagement: React.FC = () => {
  const [modules, setModules] = useState<Module[]>([]);
  const [filieres, setFilieres] = useState<Filiere[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [open, setOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    nom: '',
    filiereId: '',
    niveau: 1,
    semestre: 1,
    volumeHoraire: 30,
    statut: 'ACTIF',
    competencesRequises: '',
    enseignantResponsableId: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [modulesRes, filieresRes, teachersRes] = await Promise.all([
        client.get('/modules'),
        client.get('/filieres'),
        client.get('/teachers')
      ]);
      // Handle wrapped API response
      const modulesData = modulesRes.data?.data || modulesRes.data || [];
      const filieresData = filieresRes.data?.data || filieresRes.data || [];
      const teachersData = teachersRes.data?.data || teachersRes.data || [];
      setModules(Array.isArray(modulesData) ? modulesData : []);
      setFilieres(Array.isArray(filieresData) ? filieresData : []);
      setTeachers(Array.isArray(teachersData) ? teachersData : []);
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
    setFormData({ nom: '', filiereId: '', niveau: 1, semestre: 1, volumeHoraire: 30, statut: 'ACTIF', competencesRequises: '', enseignantResponsableId: '' });
  };

  const handleEdit = (module: Module) => {
    setEditingId(module.id);
    setFormData({
      nom: module.nom,
      filiereId: module.filiere?.id || '',
      niveau: module.niveau || 1,
      semestre: module.semestre || 1,
      volumeHoraire: module.volumeHoraire || 30,
      statut: module.statut || 'ACTIF',
      competencesRequises: module.competencesRequises || '',
      enseignantResponsableId: module.enseignantResponsable?.id || ''
    });
    setOpen(true);
  };

  const handleChange = (e: React.ChangeEvent<any>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        nom: formData.nom,
        niveau: formData.niveau,
        semestre: formData.semestre,
        volumeHoraire: formData.volumeHoraire,
        statut: formData.statut,
        competencesRequises: formData.competencesRequises,
        filiere: formData.filiereId ? { id: formData.filiereId } : null,
        enseignantResponsable: formData.enseignantResponsableId ? { id: formData.enseignantResponsableId } : null
      };
      
      if (editingId) {
        await client.put(`/modules/${editingId}`, payload);
      } else {
        await client.post('/modules', payload);
      }
      fetchData();
      handleClose();
    } catch (err: any) {
      console.error('Error saving module:', err);
      setError(err.response?.data?.message || 'Failed to save module');
    }
  };

  const handleDeleteClick = (id: string) => {
    setDeleteId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await client.delete(`/modules/${deleteId}`);
      fetchData();
      setDeleteDialogOpen(false);
      setDeleteId(null);
    } catch (err: any) {
      console.error('Error deleting module:', err);
      setError(err.response?.data?.message || 'Failed to delete module');
      setDeleteDialogOpen(false);
      setDeleteId(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setDeleteId(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIF': return 'success';
      case 'ARCHIVE': return 'default';
      case 'EN_COURS': return 'info';
      default: return 'default';
    }
  };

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
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#0F3460' }}>
            Module Management
          </Typography>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={handleOpen}
            sx={{ borderRadius: 2, px: 4, py: 1, fontWeight: 'bold', boxShadow: '0 4px 14px 0 rgba(0,118,255,0.39)' }}
          >
            Add New Module
          </Button>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError(null)}>{error}</Alert>}

        <TableContainer component={Paper} sx={{ borderRadius: 4, boxShadow: '0 10px 30px 0 rgba(0,0,0,0.05)' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f4f6f8' }}>
                <TableCell sx={{ fontWeight: 'bold' }}>Module Name</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Filière</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Year</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Semester</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Hours</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Responsible Teacher</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <AnimatePresence>
                {modules.length > 0 ? (
                  modules.map((mod) => (
                    <TableRow key={mod.id} component={motion.tr} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <TableCell>
                        <Box>
                          <Typography fontWeight={600}>{mod.nom}</Typography>
                          {mod.competencesRequises && (
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                              Skills: {mod.competencesRequises}
                            </Typography>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        {mod.filiere ? (
                          <Chip label={mod.filiere.nom} size="small" color="primary" variant="outlined" />
                        ) : '-'}
                      </TableCell>
                      <TableCell>Year {mod.niveau || 1}</TableCell>
                      <TableCell>S{mod.semestre}</TableCell>
                      <TableCell>{mod.volumeHoraire}h</TableCell>
                      <TableCell>
                        {mod.enseignantResponsable ? (
                          <Typography variant="body2">
                            {mod.enseignantResponsable.prenom} {mod.enseignantResponsable.nom}
                          </Typography>
                        ) : (
                          <Typography variant="body2" color="text.secondary">Not assigned</Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={mod.statut === 'ACTIF' ? 'Active' : mod.statut === 'ARCHIVE' ? 'Archived' : mod.statut} 
                          color={getStatusColor(mod.statut) as any}
                          size="small" 
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton color="primary" onClick={() => handleEdit(mod)}><EditIcon /></IconButton>
                        <IconButton color="error" onClick={() => handleDeleteClick(mod.id)}><DeleteIcon /></IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} align="center">No modules found.</TableCell>
                  </TableRow>
                )}
              </AnimatePresence>
            </TableBody>
          </Table>
        </TableContainer>

        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
          <DialogTitle sx={{ fontWeight: 'bold', pt: 3 }}>{editingId ? 'Edit Module' : 'Add New Module'}</DialogTitle>
          <DialogContent>
            <TextField name="nom" label="Module Name" fullWidth sx={{ mt: 1 }} value={formData.nom} onChange={handleChange} />
            <TextField 
              name="filiereId" 
              select 
              label="Filière" 
              fullWidth 
              sx={{ mt: 2 }} 
              value={formData.filiereId} 
              onChange={handleChange}
            >
              <MenuItem value="">-- Select Filière --</MenuItem>
              {filieres.map(f => <MenuItem key={f.id} value={f.id}>{f.nom}</MenuItem>)}
            </TextField>
            <TextField 
              name="enseignantResponsableId" 
              select 
              label="Responsible Teacher" 
              fullWidth 
              sx={{ mt: 2 }} 
              value={formData.enseignantResponsableId} 
              onChange={handleChange}
            >
              <MenuItem value="">-- Select Teacher --</MenuItem>
              {teachers.map(t => <MenuItem key={t.id} value={t.id}>{t.prenom} {t.nom}</MenuItem>)}
            </TextField>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, mt: 2 }}>
              <TextField name="niveau" label="Year" type="number" fullWidth value={formData.niveau} onChange={handleChange} inputProps={{ min: 1, max: 5 }} helperText="1st, 2nd, 3rd year..." />
              <TextField name="semestre" label="Semester" type="number" fullWidth value={formData.semestre} onChange={handleChange} inputProps={{ min: 1, max: 2 }} helperText="1 or 2" />
              <TextField name="volumeHoraire" label="Hours" type="number" fullWidth value={formData.volumeHoraire} onChange={handleChange} />
            </Box>
            <TextField 
              name="competencesRequises" 
              label="Required Competencies/Skills" 
              fullWidth 
              multiline 
              rows={2}
              sx={{ mt: 2 }} 
              value={formData.competencesRequises} 
              onChange={handleChange}
              helperText="e.g., Programming basics, Mathematics, Database knowledge"
            />
            <TextField name="statut" select label="Status" fullWidth sx={{ mt: 2 }} value={formData.statut} onChange={handleChange}>
              <MenuItem value="ACTIF">Active</MenuItem>
              <MenuItem value="ARCHIVE">Archived</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleClose}>Cancel</Button>
            <Button variant="contained" onClick={handleSubmit} sx={{ borderRadius: 2, px: 4 }}>
              {editingId ? 'Update' : 'Save'} Module
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
          <DialogTitle sx={{ fontWeight: 'bold', pt: 3 }}>Confirm Delete</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete this module? This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleDeleteCancel} sx={{ textTransform: 'none' }}>Cancel</Button>
            <Button 
              variant="contained" 
              color="error"
              onClick={handleDeleteConfirm} 
              sx={{ borderRadius: 2, px: 4, textTransform: 'none' }}
            >
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </motion.div>
    </Layout>
  );
};

export default ModuleManagement;
