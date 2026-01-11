import React, { useState } from 'react';
import { 
  Box, Drawer, AppBar, Toolbar, List, Typography, Divider, 
  IconButton, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Avatar, Tooltip, Chip
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import SchoolIcon from '@mui/icons-material/School';
import EventNoteIcon from '@mui/icons-material/EventNote';
import AssessmentIcon from '@mui/icons-material/Assessment';
import LogoutIcon from '@mui/icons-material/Logout';
import CategoryIcon from '@mui/icons-material/Category';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import PersonIcon from '@mui/icons-material/Person';
import BadgeIcon from '@mui/icons-material/Badge';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import FeedbackIcon from '@mui/icons-material/Feedback';
import LinkIcon from '@mui/icons-material/Link';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

const drawerWidth = 280;

interface LayoutProps {
  children: React.ReactNode;
}

// Role definitions
type UserRole = 'ADMIN' | 'ENSEIGNANT' | 'ETUDIANT';

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get user role from localStorage - check both 'role' and 'userRole' for compatibility
  const storedRole = localStorage.getItem('role') || localStorage.getItem('userRole') || 'ADMIN';
  const userRole = storedRole.trim().toUpperCase() as UserRole;
  const userName = localStorage.getItem('username') || 'User';
  
  // Debug log - remove after fixing
  console.log('Stored role:', storedRole, '| Processed role:', userRole);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userRole');
    localStorage.removeItem('username');
    localStorage.removeItem('studentId');
    localStorage.removeItem('teacherId');
    localStorage.removeItem('userId');
    navigate('/login');
  };

  // All menu items with role restrictions
  // Teachers: Dashboard and Evaluations for grading students
  // Students: Feedback only in management section
  // Admin: Full access
  const allMenuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard', roles: ['ADMIN', 'ENSEIGNANT'] },
    { text: 'Filières', icon: <CategoryIcon />, path: '/filieres', roles: ['ADMIN'] },
    { text: 'Modules', icon: <SchoolIcon />, path: '/modules', roles: ['ADMIN'] },
    { text: 'Students', icon: <PeopleIcon />, path: '/students', roles: ['ADMIN'] },
    { text: 'Teachers', icon: <BadgeIcon />, path: '/teachers', roles: ['ADMIN'] },
    { text: 'Rooms', icon: <MeetingRoomIcon />, path: '/rooms', roles: ['ADMIN'] },
    { text: 'Affectations', icon: <LinkIcon />, path: '/affectations', roles: ['ADMIN'] },
    { text: 'Assignments', icon: <AssignmentIndIcon />, path: '/assignments', roles: ['ADMIN', 'ENSEIGNANT'] },
    { text: 'Schedule', icon: <EventNoteIcon />, path: '/schedule', roles: ['ADMIN'] },
    { text: 'Evaluations', icon: <AssessmentIcon />, path: '/evaluations', roles: ['ADMIN', 'ENSEIGNANT'] },
    { text: 'Feedback', icon: <FeedbackIcon />, path: '/feedback', roles: ['ADMIN', 'ETUDIANT'] },
  ];

  // Portal items with role restrictions  
  // Teachers: Teacher Portal only
  // Students: Student Portal only
  // Admin: Both portals for testing
  const allPortalItems = [
    { text: 'My Courses', icon: <PersonIcon />, path: '/student-portal', roles: ['ETUDIANT'] },
    { text: 'My Teaching', icon: <BadgeIcon />, path: '/teacher-portal', roles: ['ENSEIGNANT'] },
    // Admin can access both portals for testing
    { text: 'Student Portal', icon: <PersonIcon />, path: '/student-portal', roles: ['ADMIN'] },
    { text: 'Teacher Portal', icon: <BadgeIcon />, path: '/teacher-portal', roles: ['ADMIN'] },
  ];

  // Filter menu items based on role - direct filtering without useMemo for immediate updates
  const menuItems = allMenuItems.filter(item => item.roles.includes(userRole));
  const portalItems = allPortalItems.filter(item => item.roles.includes(userRole));

  // Get role display info
  const getRoleInfo = () => {
    switch (userRole) {
      case 'ADMIN':
        return { label: 'Administrator', color: '#00D4FF', bgcolor: 'rgba(0, 212, 255, 0.15)' };
      case 'ENSEIGNANT':
        return { label: 'Teacher', color: '#10B981', bgcolor: 'rgba(16, 185, 129, 0.15)' };
      case 'ETUDIANT':
        return { label: 'Student', color: '#6366F1', bgcolor: 'rgba(99, 102, 241, 0.15)' };
      default:
        return { label: 'User', color: '#64748B', bgcolor: 'rgba(100, 116, 139, 0.15)' };
    }
  };

  const roleInfo = getRoleInfo();

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#0F3460', color: 'white' }}>
      <Toolbar sx={{ px: 3, py: 3 }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Typography variant="h5" noWrap component="div" sx={{ fontWeight: 800, letterSpacing: 1, color: '#00D4FF' }}>
            EDU<span style={{ color: 'white' }}>MANAGER</span>
          </Typography>
        </motion.div>
      </Toolbar>
      
      {/* User Info & Role Badge */}
      <Box sx={{ px: 2, pb: 2 }}>
        <Box sx={{ 
          p: 2, 
          borderRadius: 2, 
          bgcolor: 'rgba(255,255,255,0.05)',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          mb: 2
        }}>
          <Avatar sx={{ 
            width: 40, 
            height: 40, 
            bgcolor: roleInfo.color,
            fontSize: '1rem',
            fontWeight: 700
          }}>
            {userName.substring(0, 2).toUpperCase()}
          </Avatar>
          <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
            <Typography 
              variant="body2" 
              sx={{ 
                fontWeight: 600, 
                color: 'white',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              {userName}
            </Typography>
            <Chip 
              label={roleInfo.label}
              size="small"
              sx={{ 
                height: 20,
                fontSize: '0.65rem',
                fontWeight: 600,
                color: roleInfo.color,
                bgcolor: roleInfo.bgcolor,
                '& .MuiChip-label': { px: 1 }
              }}
            />
          </Box>
        </Box>
        <Divider sx={{ bgcolor: 'rgba(255,255,255,0.1)' }} />
      </Box>
      
      <List sx={{ px: 2, flexGrow: 1 }}>
        {menuItems.length > 0 && (
          <Typography variant="caption" sx={{ px: 2, py: 1, color: 'rgba(255,255,255,0.4)', fontWeight: 600, letterSpacing: 1 }}>
            MANAGEMENT
          </Typography>
        )}
        {menuItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton 
                onClick={() => navigate(item.path)}
                sx={{ 
                  borderRadius: 3,
                  bgcolor: active ? 'rgba(0, 212, 255, 0.15)' : 'transparent',
                  color: active ? '#00D4FF' : 'rgba(255,255,255,0.7)',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.05)' },
                  transition: 'all 0.3s'
                }}
              >
                <ListItemIcon sx={{ color: active ? '#00D4FF' : 'rgba(255,255,255,0.5)', minWidth: 45 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: active ? 700 : 500, fontSize: '0.9rem' }} />
              </ListItemButton>
            </ListItem>
          );
        })}
        
        {portalItems.length > 0 && (
          <>
            <Divider sx={{ my: 2, bgcolor: 'rgba(255,255,255,0.1)' }} />
            
            <Typography variant="caption" sx={{ px: 2, py: 1, color: 'rgba(255,255,255,0.4)', fontWeight: 600, letterSpacing: 1 }}>
              {userRole === 'ETUDIANT' ? 'MY PORTAL' : userRole === 'ENSEIGNANT' ? 'MY PORTAL' : 'PORTALS'}
            </Typography>
          </>
        )}
        {portalItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton 
                onClick={() => navigate(item.path)}
                sx={{ 
                  borderRadius: 3,
                  bgcolor: active ? 'rgba(0, 200, 83, 0.15)' : 'transparent',
                  color: active ? '#00C853' : 'rgba(255,255,255,0.7)',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.05)' },
                  transition: 'all 0.3s'
                }}
              >
                <ListItemIcon sx={{ color: active ? '#00C853' : 'rgba(255,255,255,0.5)', minWidth: 45 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: active ? 700 : 500, fontSize: '0.9rem' }} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      <Box sx={{ p: 2 }}>
        <ListItemButton 
          onClick={handleLogout}
          sx={{ borderRadius: 3, color: '#ff4d4d', '&:hover': { bgcolor: 'rgba(255, 77, 77, 0.1)' } }}
        >
          <ListItemIcon sx={{ color: '#ff4d4d', minWidth: 45 }}><LogoutIcon /></ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8fafc' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          bgcolor: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(8px)',
          color: '#0F3460',
          boxShadow: 'none',
          borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 700 }}>
            {menuItems.find(i => i.path === location.pathname)?.text || 'Management System'}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Tooltip title="Profile">
              <IconButton size="small">
                <Avatar sx={{ width: 35, height: 35, bgcolor: '#00D4FF', fontSize: '0.9rem' }}>AD</Avatar>
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, border: 'none' },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, border: 'none' },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box
        component="main"
        sx={{ 
          flexGrow: 1, 
          p: { xs: 2, sm: 4 }, 
          width: { sm: `calc(100% - ${drawerWidth}px)` }, 
          mt: 8,
          transition: 'all 0.3s'
        }}
      >
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          {children}
        </motion.div>
      </Box>
    </Box>
  );
};

export default Layout;
