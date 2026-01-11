import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Container, Paper, Avatar, MenuItem } from '@mui/material';
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import client from '../api/client';

const RegisterPage: React.FC = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('ETUDIANT');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            await client.post('/auth/register', { 
                username, 
                email, 
                password, 
                role 
            });
            navigate('/login');
        } catch (err: any) {
            setError('Registration failed. Please try again.');
        }
    };

    return (
        <Container component="main" maxWidth="xs">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
            >
                <Box sx={{ marginTop: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Paper elevation={6} sx={{ padding: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', borderRadius: 4 }}>
                        <Avatar sx={{ m: 1, bgcolor: 'secondary.main' }}>
                            <PersonAddOutlinedIcon />
                        </Avatar>
                        <Typography component="h1" variant="h5" sx={{ fontWeight: 'bold', mb: 2 }}>
                            Create Account
                        </Typography>
                        {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}
                        <Box component="form" onSubmit={handleSubmit} noValidate>
                            <TextField margin="normal" required fullWidth label="Username" autoFocus value={username} onChange={(e) => setUsername(e.target.value)} />
                            <TextField margin="normal" required fullWidth label="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
                            <TextField margin="normal" required fullWidth label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                            <TextField select margin="normal" required fullWidth label="Role" value={role} onChange={(e) => setRole(e.target.value)}>
                                <MenuItem value="ADMIN">Admin</MenuItem>
                                <MenuItem value="ENSEIGNANT">Teacher</MenuItem>
                                <MenuItem value="ETUDIANT">Student</MenuItem>
                            </TextField>
                            <Button type="submit" fullWidth variant="contained" sx={{ mt: 3, mb: 2, py: 1.5, borderRadius: 3, fontWeight: 'bold' }}>
                                Sign Up
                            </Button>
                            <Typography variant="body2" align="center">
                                Already have an account? <Link to="/login">Sign In</Link>
                            </Typography>
                        </Box>
                    </Paper>
                </Box>
            </motion.div>
        </Container>
    );
};

export default RegisterPage;
