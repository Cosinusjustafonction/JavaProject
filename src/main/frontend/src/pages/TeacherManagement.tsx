import React, { useEffect, useState } from 'react';
import { 
  Typography, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Button, Box, IconButton, Dialog, DialogTitle, 
  DialogContent, TextField, DialogActions, MenuItem, Chip, CircularProgress, Alert
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import client from '../api/client';

interface Teacher {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  specialite: string;
  statusEmploi: string;
}

const TeacherManagement: React.FC = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [open, setOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    specialite: '',
    statusEmploi: 'PERMANENT'
  });

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const response = await client.get('/teachers');
      // Handle wrapped API response
      const teachersData = response.data?.data || response.data || [];
      setTeachers(Array.isArray(teachersData) ? teachersData : []);
      setError(null);
    } catch (err: any) {
      console.error('Error fetching teachers:', err);
      setError('Failed to load teachers');
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setEditingId(null);
    setFormData({ nom: '', prenom: '', email: '', specialite: '', statusEmploi: 'PERMANENT' });
  };

  const handleEdit = (teacher: Teacher) => {
    setEditingId(teacher.id);
    setFormData({
      nom: teacher.nom,
      prenom: teacher.prenom,
      email: teacher.email,
      specialite: teacher.specialite || '',
      statusEmploi: teacher.statusEmploi || 'PERMANENT'
    });
    setOpen(true);
  };

  const handleChange = (e: React.ChangeEvent<any>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      if (editingId) {
        await client.put(`/teachers/${editingId}`, formData);
      } else {
        await client.post('/teachers', formData);
      }
      fetchTeachers();
      handleClose();
    } catch (err: any) {
      console.error('Error saving teacher:', err);
      setError(err.response?.data?.message || 'Failed to save teacher');
    }
  };

  const handleDeleteClick = (id: string) => {
    setDeleteId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await client.delete(`/teachers/${deleteId}`);
      fetchTeachers();
      setDeleteDialogOpen(false);
      setDeleteId(null);
    } catch (err: any) {
      console.error('Error deleting teacher:', err);
      setError(err.response?.data?.message || 'Failed to delete teacher');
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
      case 'PERMANENT': return 'success';
      case 'CONTRACTUEL': return 'info';
      case 'VACATAIRE': return 'warning';
      case 'CONGE': return 'default';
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
            Teacher Management
          </Typography>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={handleOpen}
            sx={{ borderRadius: 2, px: 4, py: 1, fontWeight: 'bold', boxShadow: '0 4px 14px 0 rgba(0,118,255,0.39)' }}
          >
            Add New Teacher
          </Button>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError(null)}>{error}</Alert>}

        <TableContainer component={Paper} sx={{ borderRadius: 4, boxShadow: '0 10px 30px 0 rgba(0,0,0,0.05)' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f4f6f8' }}>
                <TableCell sx={{ fontWeight: 'bold' }}>First Name</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Last Name</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Specialization</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <AnimatePresence>
                {teachers.length > 0 ? (
                  teachers.map((teacher) => (
                    <TableRow key={teacher.id} component={motion.tr} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <TableCell>{teacher.prenom}</TableCell>
                      <TableCell>{teacher.nom}</TableCell>
                      <TableCell>{teacher.email}</TableCell>
                      <TableCell>{teacher.specialite || '-'}</TableCell>
                      <TableCell>
                        <Chip 
                          label={teacher.statusEmploi} 
                          color={getStatusColor(teacher.statusEmploi) as any}
                          size="small" 
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton color="primary" onClick={() => handleEdit(teacher)}><EditIcon /></IconButton>
                        <IconButton color="error" onClick={() => handleDeleteClick(teacher.id)}><DeleteIcon /></IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center">No teachers found.</TableCell>
                  </TableRow>
                )}
              </AnimatePresence>
            </TableBody>
          </Table>
        </TableContainer>

        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
          <DialogTitle sx={{ fontWeight: 'bold', pt: 3 }}>{editingId ? 'Edit Teacher' : 'Add New Teacher'}</DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mt: 1 }}>
              <TextField name="prenom" label="First Name" fullWidth value={formData.prenom} onChange={handleChange} />
              <TextField name="nom" label="Last Name" fullWidth value={formData.nom} onChange={handleChange} />
            </Box>
            <TextField name="email" label="Email" fullWidth sx={{ mt: 2 }} value={formData.email} onChange={handleChange} />
            <TextField name="specialite" label="Specialization" fullWidth sx={{ mt: 2 }} value={formData.specialite} onChange={handleChange} />
            <TextField name="statusEmploi" select label="Employment Status" fullWidth sx={{ mt: 2 }} value={formData.statusEmploi} onChange={handleChange}>
              <MenuItem value="PERMANENT">Permanent</MenuItem>
              <MenuItem value="CONTRACTUEL">Contract</MenuItem>
              <MenuItem value="VACATAIRE">Part-time</MenuItem>
              <MenuItem value="CONGE">On Leave</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleClose}>Cancel</Button>
            <Button variant="contained" onClick={handleSubmit} sx={{ borderRadius: 2, px: 4 }}>
              {editingId ? 'Update' : 'Save'} Teacher
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
          <DialogTitle sx={{ fontWeight: 'bold', pt: 3 }}>Confirm Delete</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete this teacher? This action cannot be undone.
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

export default TeacherManagement;
