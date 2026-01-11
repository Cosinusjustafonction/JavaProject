import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Card, CardContent, Button, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, Grid, CircularProgress, Alert, Avatar, Chip, Rating
} from '@mui/material';
import { motion } from 'framer-motion';
import Layout from '../components/Layout';
import FeedbackIcon from '@mui/icons-material/Feedback';
import AddIcon from '@mui/icons-material/Add';
import PersonIcon from '@mui/icons-material/Person';
import client from '../api/client';

interface Feedback {
  id: string;
  contenu: string;
  dateCreation: string;
  etudiant?: { id: string; prenom: string; nom: string };
  enseignant?: { id: string; prenom: string; nom: string };
  module?: { id: string; nom: string };
}

const FeedbackPage: React.FC = () => {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({ contenu: '' });
  const role = localStorage.getItem('role') || localStorage.getItem('userRole');
  const studentId = localStorage.getItem('studentId');

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      let response;
      if (role === 'ETUDIANT' && studentId) {
        response = await client.get(`/feedbacks/student/${studentId}`);
      } else {
        response = await client.get('/feedbacks');
      }
      const data = response.data?.data || response.data || [];
      setFeedbacks(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load feedback');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const handleSubmit = async () => {
    if (!formData.contenu.trim()) return;
    try {
      await client.post('/feedbacks', {
        contenu: formData.contenu,
        etudiant: studentId ? { id: studentId } : null
      });
      setDialogOpen(false);
      setFormData({ contenu: '' });
      fetchFeedbacks();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit feedback');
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
            <FeedbackIcon sx={{ fontSize: 40, color: '#6366F1' }} />
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#0F3460' }}>
              {role === 'ETUDIANT' ? 'My Feedback' : 'All Feedback'}
            </Typography>
          </Box>
          {role === 'ETUDIANT' && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setDialogOpen(true)}
              sx={{ bgcolor: '#6366F1', borderRadius: 3, px: 3, '&:hover': { bgcolor: '#4F46E5' } }}
            >
              Submit Feedback
            </Button>
          )}
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>{error}</Alert>}

        <Grid container spacing={3}>
          {feedbacks.map((feedback, index) => (
            <Grid item xs={12} md={6} key={feedback.id}>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Card sx={{ borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Avatar sx={{ bgcolor: '#6366F1' }}>
                        <PersonIcon />
                      </Avatar>
                      <Box>
                        <Typography fontWeight={600}>
                          {feedback.etudiant 
                            ? `${feedback.etudiant.prenom} ${feedback.etudiant.nom}`
                            : 'Anonymous'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(feedback.dateCreation).toLocaleDateString()}
                        </Typography>
                      </Box>
                      {feedback.module && (
                        <Chip label={feedback.module.nom} size="small" sx={{ ml: 'auto' }} />
                      )}
                    </Box>
                    <Typography sx={{ color: '#64748B', lineHeight: 1.8 }}>
                      {feedback.contenu}
                    </Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
          {feedbacks.length === 0 && (
            <Grid item xs={12}>
              <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
                <FeedbackIcon sx={{ fontSize: 64, color: '#E2E8F0', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">No feedback yet</Typography>
                {role === 'ETUDIANT' && (
                  <Typography variant="body2" color="text.secondary">
                    Share your thoughts and suggestions!
                  </Typography>
                )}
              </Paper>
            </Grid>
          )}
        </Grid>

        {/* Submit Feedback Dialog */}
        <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Submit Feedback</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              multiline
              rows={5}
              label="Your Feedback"
              value={formData.contenu}
              onChange={(e) => setFormData({ contenu: e.target.value })}
              placeholder="Share your thoughts, suggestions, or concerns..."
              sx={{ mt: 2 }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} variant="contained" sx={{ bgcolor: '#6366F1' }}>
              Submit
            </Button>
          </DialogActions>
        </Dialog>
      </motion.div>
    </Layout>
  );
};

export default FeedbackPage;
