import React, { useEffect, useState } from 'react';
import { 
  Typography, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Button, Box, IconButton, Dialog, DialogTitle, 
  DialogContent, TextField, DialogActions, Chip, CircularProgress, Alert,
  Card, CardContent, Grid
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SchoolIcon from '@mui/icons-material/School';
import PeopleIcon from '@mui/icons-material/People';
import BookIcon from '@mui/icons-material/Book';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import client from '../api/client';

interface Filiere {
  id: string;
  nom: string;
  description: string;
  dateCreation: string;
  isActive: boolean;
}

interface FiliereStats {
  filiereId: string;
  filiereNom: string;
  studentCount: number;
  moduleCount: number;
  teacherCount: number;
}

const FiliereManagement: React.FC = () => {
  const [filieres, setFilieres] = useState<Filiere[]>([]);
  const [stats, setStats] = useState<FiliereStats[]>([]);
  const [open, setOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    isActive: true
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [filieresRes, dashboardRes] = await Promise.all([
        client.get('/filieres'),
        client.get('/dashboard/stats')
      ]);
      // Handle wrapped API response
      const filieresData = filieresRes.data?.data || filieresRes.data || [];
      setFilieres(Array.isArray(filieresData) ? filieresData : []);
      
      // Get stats from dashboard
      const dashData = dashboardRes.data?.data || dashboardRes.data || {};
      setStats(dashData.filiereStats || []);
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
    setFormData({ nom: '', description: '', isActive: true });
  };

  const handleEdit = (filiere: Filiere) => {
    setEditingId(filiere.id);
    setFormData({
      nom: filiere.nom,
      description: filiere.description || '',
      isActive: filiere.isActive !== false
    });
    setOpen(true);
  };

  const handleChange = (e: React.ChangeEvent<any>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      if (editingId) {
        await client.put(`/filieres/${editingId}`, formData);
      } else {
        await client.post('/filieres', formData);
      }
      fetchData();
      handleClose();
    } catch (err: any) {
      console.error('Error saving filière:', err);
      setError(err.response?.data?.message || 'Failed to save filière');
    }
  };

  const handleDeleteClick = (id: string) => {
    setDeleteId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await client.delete(`/filieres/${deleteId}`);
      fetchData();
      setDeleteDialogOpen(false);
      setDeleteId(null);
    } catch (err: any) {
      console.error('Error deleting filière:', err);
      setError(err.response?.data?.message || 'Failed to delete filière');
      setDeleteDialogOpen(false);
      setDeleteId(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setDeleteId(null);
  };

  const getStats = (filiereId: string): FiliereStats | undefined => {
    return stats.find(s => s.filiereId === filiereId);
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
            Filière Management
          </Typography>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={handleOpen}
            sx={{ borderRadius: 2, px: 4, py: 1, fontWeight: 'bold', boxShadow: '0 4px 14px 0 rgba(0,118,255,0.39)' }}
          >
            Add New Filière
          </Button>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError(null)}>{error}</Alert>}

        {/* Filière Cards with Stats */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {filieres.map((filiere) => {
            const filiereStats = getStats(filiere.id);
            return (
              <Grid item xs={12} md={6} lg={4} key={filiere.id}>
                <Card 
                  component={motion.div}
                  whileHover={{ y: -5 }}
                  sx={{ 
                    borderRadius: 4, 
                    boxShadow: '0 10px 30px 0 rgba(0,0,0,0.08)',
                    height: '100%',
                    position: 'relative',
                    overflow: 'visible'
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: '#0F3460', mb: 1 }}>
                          {filiere.nom}
                        </Typography>
                        <Chip 
                          label={filiere.isActive ? 'Active' : 'Inactive'} 
                          color={filiere.isActive ? 'success' : 'default'}
                          size="small" 
                        />
                      </Box>
                      <Box>
                        <IconButton size="small" color="primary" onClick={() => handleEdit(filiere)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDeleteClick(filiere.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3, minHeight: 40 }}>
                      {filiere.description || 'No description available'}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', gap: 3, pt: 2, borderTop: '1px solid rgba(0,0,0,0.08)' }}>
                      <Box sx={{ textAlign: 'center', flex: 1 }}>
                        <Box sx={{ 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          width: 40, 
                          height: 40, 
                          borderRadius: 2, 
                          bgcolor: 'rgba(15,52,96,0.1)', 
                          mb: 1 
                        }}>
                          <PeopleIcon sx={{ color: '#0F3460' }} />
                        </Box>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                          {filiereStats?.studentCount || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">Students</Typography>
                      </Box>
                      <Box sx={{ textAlign: 'center', flex: 1 }}>
                        <Box sx={{ 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          width: 40, 
                          height: 40, 
                          borderRadius: 2, 
                          bgcolor: 'rgba(0,212,255,0.1)', 
                          mb: 1 
                        }}>
                          <BookIcon sx={{ color: '#00D4FF' }} />
                        </Box>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                          {filiereStats?.moduleCount || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">Modules</Typography>
                      </Box>
                      <Box sx={{ textAlign: 'center', flex: 1 }}>
                        <Box sx={{ 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          width: 40, 
                          height: 40, 
                          borderRadius: 2, 
                          bgcolor: 'rgba(0,200,83,0.1)', 
                          mb: 1 
                        }}>
                          <SchoolIcon sx={{ color: '#00C853' }} />
                        </Box>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                          {filiereStats?.teacherCount || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">Teachers</Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
          {filieres.length === 0 && (
            <Grid item xs={12}>
              <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 4 }}>
                <Typography color="text.secondary">No filières found. Create one to get started.</Typography>
              </Paper>
            </Grid>
          )}
        </Grid>

        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
          <DialogTitle sx={{ fontWeight: 'bold', pt: 3 }}>{editingId ? 'Edit Filière' : 'Add New Filière'}</DialogTitle>
          <DialogContent>
            <TextField 
              name="nom" 
              label="Filière Name" 
              fullWidth 
              sx={{ mt: 1 }} 
              value={formData.nom} 
              onChange={handleChange}
              placeholder="e.g., Computer Science, Business Administration"
            />
            <TextField 
              name="description" 
              label="Description" 
              fullWidth 
              multiline
              rows={3}
              sx={{ mt: 2 }} 
              value={formData.description} 
              onChange={handleChange}
              placeholder="Describe the program..."
            />
            <TextField 
              name="isActive" 
              select 
              label="Status" 
              fullWidth 
              sx={{ mt: 2 }} 
              value={formData.isActive ? 'true' : 'false'} 
              onChange={(e) => setFormData({ ...formData, isActive: e.target.value === 'true' })}
              SelectProps={{ native: true }}
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </TextField>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleClose}>Cancel</Button>
            <Button variant="contained" onClick={handleSubmit} sx={{ borderRadius: 2, px: 4 }}>
              {editingId ? 'Update' : 'Create'} Filière
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
          <DialogTitle sx={{ fontWeight: 'bold', pt: 3 }}>Confirm Delete</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete this filière? This will affect associated students and modules. This action cannot be undone.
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

export default FiliereManagement;
