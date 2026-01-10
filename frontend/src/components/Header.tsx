'use client';

import { Container, Navbar, Nav, NavDropdown, Button } from 'react-bootstrap';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { FaUser, FaSignOutAlt, FaChartLine, FaGraduationCap, FaLightbulb, FaFire, FaShieldAlt, FaRobot, FaSun, FaMoon } from 'react-icons/fa';

export default function Header() {
  const { user, userData, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <Navbar expand="lg" className="navbar">
      <Container>
        <Navbar.Brand
          onClick={() => router.push(user ? '/dashboard' : '/')}
          className="navbar-brand"
          style={{ cursor: 'pointer' }}
        >
          <FaGraduationCap className="me-2" />
          PathForge
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto align-items-center gap-2">
            <Button
              variant="link"
              onClick={toggleTheme}
              className="p-1 me-2 text-primary"
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              style={{ fontSize: '1.2rem', textDecoration: 'none' }}
            >
              {theme === 'light' ? <FaMoon /> : <FaSun />}
            </Button>

            {user && userData ? (
              <>
                <Nav.Link onClick={() => router.push('/dashboard')}>
                  Dashboard
                </Nav.Link>
                <Nav.Link onClick={() => router.push('/templates')}>
                  Templates
                </Nav.Link>
                <Nav.Link onClick={() => router.push('/roadmap')}>
                  My Roadmaps
                </Nav.Link>
                <Nav.Link onClick={() => router.push('/skills')}>
                  Skills
                </Nav.Link>
                <Nav.Link onClick={() => router.push('/projects')}>
                  <FaLightbulb className="me-1" />
                  Projects
                </Nav.Link>
                <Nav.Link onClick={() => router.push('/trending')}>
                  <FaFire className="me-1" />
                  Trending
                </Nav.Link>
                {process.env.NEXT_PUBLIC_ADMIN_UID && (user as any)?.uid === process.env.NEXT_PUBLIC_ADMIN_UID && (
                  <Nav.Link
                    onClick={() => router.push('/admin')}
                    style={{
                      color: '#E74C3C',
                      fontWeight: 'bold',
                      transition: 'color 0.3s'
                    }}
                  >
                    <FaShieldAlt className="me-1" />
                    Admin
                  </Nav.Link>
                )}
                <NavDropdown
                  title={
                    <span>
                      <FaUser className="me-2" />
                      {userData.name}
                    </span>
                  }
                  id="user-dropdown"
                  align="end"
                >
                  <NavDropdown.Item onClick={() => router.push('/profile')}>
                    Profile
                  </NavDropdown.Item>
                  <NavDropdown.Divider />
                  <NavDropdown.Item onClick={handleLogout}>
                    <FaSignOutAlt className="me-2" />
                    Logout
                  </NavDropdown.Item>
                </NavDropdown>
              </>
            ) : (
              <>
                <Nav.Link onClick={() => router.push('/login')}>
                  Login
                </Nav.Link>
                <Button
                  className="btn-primary ms-2"
                  onClick={() => router.push('/register')}
                >
                  Get Started
                </Button>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
