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

interface Filiere {
  id: string;
  nom: string;
  description: string;
}

interface Student {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  filiere: Filiere | null;
  groupe: string;
  niveau: number;
  statut: string;
}

const StudentManagement: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [filieres, setFilieres] = useState<Filiere[]>([]);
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
    filiereId: '',
    groupe: '',
    niveau: 1,
    statut: 'ACTIF'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [studentsRes, filieresRes] = await Promise.all([
        client.get('/students'),
        client.get('/filieres')
      ]);
      // Handle wrapped API response
      const studentsData = studentsRes.data?.data || studentsRes.data || [];
      const filieresData = filieresRes.data?.data || filieresRes.data || [];
      setStudents(Array.isArray(studentsData) ? studentsData : []);
      setFilieres(Array.isArray(filieresData) ? filieresData : []);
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
    setFormData({ nom: '', prenom: '', email: '', filiereId: '', groupe: '', niveau: 1, statut: 'ACTIF' });
  };

  const handleEdit = (student: Student) => {
    setEditingId(student.id);
    setFormData({
      nom: student.nom,
      prenom: student.prenom,
      email: student.email,
      filiereId: student.filiere?.id || '',
      groupe: student.groupe || '',
      niveau: student.niveau || 1,
      statut: student.statut || 'ACTIF'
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
        prenom: formData.prenom,
        email: formData.email,
        groupe: formData.groupe,
        niveau: formData.niveau,
        statut: formData.statut,
        filiere: formData.filiereId ? { id: formData.filiereId } : null
      };
      
      if (editingId) {
        await client.put(`/students/${editingId}`, payload);
      } else {
        await client.post('/students', payload);
      }
      fetchData();
      handleClose();
    } catch (err: any) {
      console.error('Error saving student:', err);
      setError(err.response?.data?.message || 'Failed to save student');
    }
  };

  const handleDeleteClick = (id: string) => {
    setDeleteId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await client.delete(`/students/${deleteId}`);
      fetchData();
      setDeleteDialogOpen(false);
      setDeleteId(null);
    } catch (err: any) {
      console.error('Error deleting student:', err);
      setError(err.response?.data?.message || 'Failed to delete student');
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
      case 'SUSPENDU': return 'warning';
      case 'DIPLOME': return 'info';
      case 'ABANDONNE': return 'error';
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
            Student Management
          </Typography>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={handleOpen}
            sx={{ borderRadius: 2, px: 4, py: 1, fontWeight: 'bold', boxShadow: '0 4px 14px 0 rgba(0,118,255,0.39)' }}
          >
            Add New Student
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
                <TableCell sx={{ fontWeight: 'bold' }}>Filière</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Level</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Group</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <AnimatePresence>
                {students.length > 0 ? (
                  students.map((student) => (
                    <TableRow key={student.id} component={motion.tr} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <TableCell>{student.prenom}</TableCell>
                      <TableCell>{student.nom}</TableCell>
                      <TableCell>{student.email}</TableCell>
                      <TableCell>
                        {student.filiere ? (
                          <Chip label={student.filiere.nom} size="small" color="primary" variant="outlined" />
                        ) : '-'}
                      </TableCell>
                      <TableCell>{student.niveau || '-'}</TableCell>
                      <TableCell>{student.groupe || '-'}</TableCell>
                      <TableCell>
                        <Chip 
                          label={student.statut} 
                          color={getStatusColor(student.statut) as any}
                          size="small" 
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton color="primary" onClick={() => handleEdit(student)}><EditIcon /></IconButton>
                        <IconButton color="error" onClick={() => handleDeleteClick(student.id)}><DeleteIcon /></IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} align="center">No students found.</TableCell>
                  </TableRow>
                )}
              </AnimatePresence>
            </TableBody>
          </Table>
        </TableContainer>

        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
          <DialogTitle sx={{ fontWeight: 'bold', pt: 3 }}>{editingId ? 'Edit Student' : 'Add New Student'}</DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mt: 1 }}>
              <TextField name="prenom" label="First Name" fullWidth value={formData.prenom} onChange={handleChange} />
              <TextField name="nom" label="Last Name" fullWidth value={formData.nom} onChange={handleChange} />
            </Box>
            <TextField name="email" label="Email" fullWidth sx={{ mt: 2 }} value={formData.email} onChange={handleChange} />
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
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, mt: 2 }}>
              <TextField name="niveau" label="Level (Year)" type="number" fullWidth value={formData.niveau} onChange={handleChange} inputProps={{ min: 1, max: 5 }} />
              <TextField name="groupe" label="Group" fullWidth value={formData.groupe} onChange={handleChange} />
              <TextField name="statut" select label="Status" fullWidth value={formData.statut} onChange={handleChange}>
                <MenuItem value="ACTIF">Active</MenuItem>
                <MenuItem value="SUSPENDU">Suspended</MenuItem>
                <MenuItem value="DIPLOME">Graduated</MenuItem>
                <MenuItem value="ABANDONNE">Dropped Out</MenuItem>
              </TextField>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleClose}>Cancel</Button>
            <Button variant="contained" onClick={handleSubmit} sx={{ borderRadius: 2, px: 4 }}>
              {editingId ? 'Update' : 'Save'} Student
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
          <DialogTitle sx={{ fontWeight: 'bold', pt: 3 }}>Confirm Delete</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete this student? This action cannot be undone.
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

export default StudentManagement;
