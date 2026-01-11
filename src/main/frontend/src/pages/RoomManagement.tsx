import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Grid, IconButton,
  Chip, CircularProgress, Alert
} from '@mui/material';
import { motion } from 'framer-motion';
import Layout from '../components/Layout';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import client from '../api/client';

interface Room {
  id: string;
  nomSalle: string;
  capacite: number;
  equipements: string;
  disponibilites: string;
}

const RoomManagement: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [formData, setFormData] = useState({
    nomSalle: '',
    capacite: 30,
    equipements: '',
    disponibilites: ''
  });

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const response = await client.get('/rooms');
      const data = response.data?.data || response.data || [];
      setRooms(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'capacite' ? parseInt(value) || 0 : value }));
  };

  const handleOpenDialog = (room?: Room) => {
    if (room) {
      setSelectedRoom(room);
      setFormData({
        nomSalle: room.nomSalle,
        capacite: room.capacite,
        equipements: room.equipements || '',
        disponibilites: room.disponibilites || ''
      });
    } else {
      setSelectedRoom(null);
      setFormData({ nomSalle: '', capacite: 30, equipements: '', disponibilites: '' });
    }
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (selectedRoom) {
        await client.put(`/rooms/${selectedRoom.id}`, formData);
      } else {
        await client.post('/rooms', formData);
      }
      setDialogOpen(false);
      fetchRooms();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save room');
    }
  };

  const handleDelete = async () => {
    if (!selectedRoom) return;
    try {
      await client.delete(`/rooms/${selectedRoom.id}`);
      setDeleteDialogOpen(false);
      setSelectedRoom(null);
      fetchRooms();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete room');
    }
  };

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
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <MeetingRoomIcon sx={{ fontSize: 40, color: '#6366F1' }} />
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#0F3460' }}>
              Room Management
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
            sx={{ bgcolor: '#6366F1', borderRadius: 3, px: 3, '&:hover': { bgcolor: '#4F46E5' } }}
          >
            Add Room
          </Button>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>{error}</Alert>}

        <TableContainer component={Paper} sx={{ borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                <TableCell sx={{ fontWeight: 700 }}>Room Name</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Capacity</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Equipment</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Availability</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rooms.map((room) => (
                <TableRow key={room.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <MeetingRoomIcon sx={{ color: '#6366F1' }} />
                      <Typography fontWeight={600}>{room.nomSalle}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip label={`${room.capacite} seats`} size="small" color="primary" />
                  </TableCell>
                  <TableCell>{room.equipements || '-'}</TableCell>
                  <TableCell>{room.disponibilites || 'Available'}</TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => handleOpenDialog(room)} color="primary">
                      <EditIcon />
                    </IconButton>
                    <IconButton 
                      onClick={() => { setSelectedRoom(room); setDeleteDialogOpen(true); }} 
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {rooms.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                    <MeetingRoomIcon sx={{ fontSize: 48, color: '#E2E8F0', mb: 1 }} />
                    <Typography color="text.secondary">No rooms found</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Add/Edit Dialog */}
        <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>{selectedRoom ? 'Edit Room' : 'Add New Room'}</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Room Name"
                  name="nomSalle"
                  value={formData.nomSalle}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Capacity"
                  name="capacite"
                  type="number"
                  value={formData.capacite}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Equipment"
                  name="equipements"
                  value={formData.equipements}
                  onChange={handleChange}
                  placeholder="e.g., Projector, Whiteboard, Computers"
                  multiline
                  rows={2}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Availability Notes"
                  name="disponibilites"
                  value={formData.disponibilites}
                  onChange={handleChange}
                  placeholder="e.g., Mon-Fri 8:00-18:00"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} variant="contained" sx={{ bgcolor: '#6366F1' }}>
              {selectedRoom ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogContent>
            <Typography>Are you sure you want to delete room "{selectedRoom?.nomSalle}"?</Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleDelete} color="error" variant="contained">Delete</Button>
          </DialogActions>
        </Dialog>
      </motion.div>
    </Layout>
  );
};

export default RoomManagement;
