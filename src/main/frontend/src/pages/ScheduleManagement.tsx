import React, { useEffect, useState } from 'react';
import { 
  Typography, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Button, Box, IconButton, Alert, Dialog, 
  DialogTitle, DialogContent, TextField, DialogActions, MenuItem 
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import client from '../api/client';

interface Schedule {
  id: string;
  module: { id: string; nom: string };
  enseignant: { id: string; nom: string; prenom: string };
  salle: { id: string; nomSalle: string };
  jourSemaine: string;
  heureDebut: string;
  heureFin: string;
  typeSeance: string;
}

const ScheduleManagement: React.FC = () => {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [modules, setModules] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    moduleId: '',
    teacherId: '',
    roomId: '',
    jourSemaine: 'Lundi',
    heureDebut: '08:00',
    heureFin: '10:00',
    typeSeance: 'COURS'
  });

  useEffect(() => {
    fetchSchedules();
    fetchInitialData();
  }, []);

  const fetchSchedules = async () => {
    try {
      const response = await client.get('/schedules');
      // Handle wrapped API response
      const schedulesData = response.data?.data || response.data || [];
      setSchedules(Array.isArray(schedulesData) ? schedulesData : []);
    } catch (error) {
      console.error('Error fetching schedules:', error);
      setError('Failed to fetch schedules');
    }
  };

  const fetchInitialData = async () => {
    try {
      const [modRes, teachRes, roomRes] = await Promise.all([
        client.get('/modules'),
        client.get('/teachers'),
        client.get('/rooms')
      ]);
      // Handle wrapped API responses
      const modData = modRes.data?.data || modRes.data || [];
      const teachData = teachRes.data?.data || teachRes.data || [];
      const roomData = roomRes.data?.data || roomRes.data || [];
      setModules(Array.isArray(modData) ? modData : []);
      setTeachers(Array.isArray(teachData) ? teachData : []);
      setRooms(Array.isArray(roomData) ? roomData : []);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setError(null);
  };

  const handleChange = (e: React.ChangeEvent<any>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      // Reconstruct the object for the backend expectations
      const payload = {
        module: { id: formData.moduleId },
        enseignant: { id: formData.teacherId },
        salle: { id: formData.roomId },
        jourSemaine: formData.jourSemaine,
        heureDebut: formData.heureDebut,
        heureFin: formData.heureFin,
        typeSeance: formData.typeSeance
      };
      await client.post('/schedules', payload);
      fetchSchedules();
      handleClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Conflict detected or invalid data');
    }
  };

  const handleDeleteClick = (id: string) => {
    setDeleteId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await client.delete(`/schedules/${deleteId}`);
      fetchSchedules();
      setDeleteDialogOpen(false);
      setDeleteId(null);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to delete schedule');
      setDeleteDialogOpen(false);
      setDeleteId(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setDeleteId(null);
  };

  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#0F3460' }}>
            Schedule Management
          </Typography>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={handleOpen}
            sx={{ borderRadius: 2, px: 4, py: 1, fontWeight: 'bold', boxShadow: '0 4px 14px 0 rgba(0,118,255,0.39)' }}
          >
            Create New Session
          </Button>
        </Box>
        
        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

        <TableContainer component={Paper} sx={{ borderRadius: 4, boxShadow: '0 10px 30px 0 rgba(0,0,0,0.05)' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f4f6f8' }}>
                <TableCell sx={{ fontWeight: 'bold' }}>Day</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Time</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Module</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Teacher</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Room</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Type</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <AnimatePresence>
                {schedules.length > 0 ? (
                  schedules.map((s) => (
                    <TableRow key={s.id} component={motion.tr} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <TableCell>{s.jourSemaine}</TableCell>
                      <TableCell>{s.heureDebut} - {s.heureFin}</TableCell>
                      <TableCell>{s.module?.nom}</TableCell>
                      <TableCell>{s.enseignant?.prenom} {s.enseignant?.nom}</TableCell>
                      <TableCell>{s.salle?.nomSalle}</TableCell>
                      <TableCell sx={{ textTransform: 'capitalize' }}>{s.typeSeance}</TableCell>
                      <TableCell>
                        <IconButton color="error" onClick={() => handleDeleteClick(s.id)}><DeleteIcon /></IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} align="center">No schedules found.</TableCell>
                  </TableRow>
                )}
              </AnimatePresence>
            </TableBody>
          </Table>
        </TableContainer>

        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
          <DialogTitle sx={{ fontWeight: 'bold', pt: 3 }}>Create New Session</DialogTitle>
          <DialogContent>
            {error && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                {error}
              </Alert>
            )}
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr', gap: 2, mt: 1 }}>
              <TextField name="moduleId" select label="Module" fullWidth value={formData.moduleId} onChange={handleChange}>
                {modules.map(m => <MenuItem key={m.id} value={m.id}>{m.nom}</MenuItem>)}
              </TextField>
              <TextField name="teacherId" select label="Teacher" fullWidth value={formData.teacherId} onChange={handleChange}>
                {teachers.map(t => <MenuItem key={t.id} value={t.id}>{t.prenom} {t.nom}</MenuItem>)}
              </TextField>
              <TextField name="roomId" select label="Room" fullWidth value={formData.roomId} onChange={handleChange}>
                {rooms.map(r => <MenuItem key={r.id} value={r.id}>{r.nomSalle} (Cap: {r.capacite})</MenuItem>)}
              </TextField>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <TextField name="jourSemaine" select label="Day" fullWidth value={formData.jourSemaine} onChange={handleChange}>
                  {['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'].map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                </TextField>
                <TextField name="typeSeance" select label="Type" fullWidth value={formData.typeSeance} onChange={handleChange}>
                  {['COURS', 'TD', 'TP', 'EXAMEN'].map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </TextField>
              </Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <TextField name="heureDebut" label="Start Time" type="time" fullWidth InputLabelProps={{ shrink: true }} value={formData.heureDebut} onChange={handleChange} />
                <TextField name="heureFin" label="End Time" type="time" fullWidth InputLabelProps={{ shrink: true }} value={formData.heureFin} onChange={handleChange} />
              </Box>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleClose}>Cancel</Button>
            <Button variant="contained" onClick={handleSubmit} sx={{ borderRadius: 2, px: 4 }}>Schedule Session</Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
          <DialogTitle sx={{ fontWeight: 'bold', pt: 3 }}>Confirm Delete</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete this schedule session? This action cannot be undone.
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

export default ScheduleManagement;
