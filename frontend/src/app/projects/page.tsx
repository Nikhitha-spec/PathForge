'use client';

import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Badge, Spinner, Alert, Modal, ListGroup } from 'react-bootstrap';
import { Zap, Bookmark, Clock, TrendingUp, Trash2, Cpu, BarChart2, Globe, ChevronRight, CheckCircle, Info } from 'react-feather';
import { FaLightbulb, FaGift, FaCode, FaRobot, FaMobileAlt, FaDatabase, FaShieldAlt, FaRocket } from 'react-icons/fa';
import { projectAPI } from '@/lib/api';
import Header from '@/components/Header';
import { projectTemplates, getAllCategories, searchTemplates } from '@/lib/projectTemplates';
import { useAuth } from '@/contexts/AuthContext';

interface Milestone {
  title: string;
  tasks: string[];
  estimated_hours: number;
}

interface ProjectPlan {
  milestones: Milestone[];
  estimated_total_hours: number;
  technical_challenges: string[];
}

interface ProjectIdea {
  _id?: string;
  id?: string;
  title: string;
  description: string;
  difficulty: string;
  technologies: string[];
  estimated_duration: string;
  learning_outcomes: string[];
  resume_impact: string;
  category?: string;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectIdea[]>([]);
  const [savedProjects, setSavedProjects] = useState<ProjectIdea[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState<'generate' | 'saved' | 'templates'>('generate');
  const [templateSearch, setTemplateSearch] = useState('');
  const [templateCategory, setTemplateCategory] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Implementation Plan State
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectIdea | null>(null);
  const [projectPlan, setProjectPlan] = useState<ProjectPlan | null>(null);
  const [loadingPlan, setLoadingPlan] = useState(false);

  // Form state
  const [skillLevel, setSkillLevel] = useState('intermediate');
  const [focusAreas, setFocusAreas] = useState('');
  const [projectCount, setProjectCount] = useState(3);

  const { token, userData } = useAuth();

  // Initialize API on mount
  useEffect(() => {
    if (userData) {
      if (userData.current_skills && userData.current_skills.length > 0) {
        const highProficiency = userData.current_skills.some(s => s.proficiency === 'Advanced' || s.proficiency === 'Expert');
        setSkillLevel(highProficiency ? 'advanced' : 'intermediate');
      }

      if (userData.interests && userData.interests.length > 0) {
        setFocusAreas(userData.interests.join(', '));
      } else if (userData.target_role_id) {
        setFocusAreas(userData.target_role_id);
      }
    }
  }, [userData]);

  useEffect(() => {
    if (activeTab === 'saved') {
      loadSavedProjects();
    }
  }, [activeTab]);

  const loadSavedProjects = async () => {
    try {
      const response = await projectAPI.getSavedProjects(token || undefined);
      setSavedProjects(response || []);
    } catch (err: any) {
      console.error('Failed to load saved projects:', err);
      setSavedProjects([]);
    }
  };

  const generateProjects = async (e: React.FormEvent) => {
    e.preventDefault();
    if (projectCount < 1 || projectCount > 10) {
      setError('Please choose between 1 and 10 projects');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const focusAreasArray = focusAreas
        .split(',')
        .map(area => area.trim())
        .filter(area => area.length > 0);

      if (focusAreasArray.length === 0) {
        setError('Please enter at least one focus area or domain');
        setLoading(false);
        return;
      }

      const response = await projectAPI.generateProjects({
        skill_level: skillLevel,
        focus_areas: focusAreasArray,
        project_count: projectCount
      }, token || '');

      setProjects(response || []);
      if (response && response.length > 0) {
        setSuccess(`Successfully generated ${response.length} custom project ideas!`);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to generate projects');
    } finally {
      setLoading(false);
    }
  };

  const handleShowPlan = async (project: ProjectIdea) => {
    setSelectedProject(project);
    setShowPlanModal(true);
    setLoadingPlan(true);
    setProjectPlan(null);

    try {
      const plan = await projectAPI.generateProjectPlan(project, token || '');
      setProjectPlan(plan);
    } catch (err: any) {
      console.error('Plan generation failed:', err);
      setError('Failed to generate implementation plan');
    } finally {
      setLoadingPlan(false);
    }
  };

  const saveProject = async (project: ProjectIdea) => {
    try {
      await projectAPI.saveProject(project, token || undefined);
      setSuccess('Project saved to your profile!');
      if (activeTab === 'saved') loadSavedProjects();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save project');
    }
  };

  const deleteProject = async (projectId: string | undefined) => {
    if (!projectId || !window.confirm('Delete this saved project?')) return;
    try {
      setDeletingId(projectId);
      await projectAPI.deleteProject(projectId, token || undefined);
      setSavedProjects(savedProjects.filter(p => p._id !== projectId));
      setSuccess('Project removed');
    } catch (err: any) {
      setError('Failed to delete project');
    } finally {
      setDeletingId(null);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    const d = difficulty.toLowerCase();
    if (d === 'beginner') return 'success';
    if (d === 'intermediate') return 'warning';
    if (d === 'advanced') return 'danger';
    return 'secondary';
  };

  const ProjectCard = ({ project, isSaved = false }: { project: ProjectIdea; isSaved?: boolean }) => {
    const isMatched = (tech: string) => {
      if (!userData?.current_skills) return false;
      return userData.current_skills.some(s => s && s.name && s.name.toLowerCase().includes(tech.toLowerCase()));
    };

    return (
      <Card className="h-100 border-0 shadow-lg hover-up transition-all" style={{
        background: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)',
        borderRadius: '1.5rem'
      }}>
        <Card.Body className="p-4">
          <div className="d-flex justify-content-between align-items-start mb-3">
            <Badge bg={getDifficultyColor(project.difficulty)} className="px-3 py-2 rounded-pill">
              {project.difficulty}
            </Badge>
            {isSaved && (
              <Button
                variant="link"
                className="text-danger p-0"
                onClick={() => deleteProject(project._id)}
                disabled={deletingId === project._id}
              >
                {deletingId === project._id ? <Spinner animation="border" size="sm" /> : <Trash2 size={18} />}
              </Button>
            )}
          </div>

          <h4 className="fw-bold mb-3">{project.title}</h4>
          <p className="text-muted small mb-4 line-clamp-3">{project.description}</p>

          <div className="mb-4">
            <div className="d-flex flex-wrap gap-2">
              {project.technologies.slice(0, 5).map((tech, idx) => (
                <Badge
                  key={idx}
                  bg={isMatched(tech) ? "primary" : "light"}
                  text={isMatched(tech) ? "white" : "dark"}
                  className="fw-normal border"
                >
                  {isMatched(tech) && <CheckCircle size={10} className="me-1" />}
                  {tech}
                </Badge>
              ))}
            </div>
          </div>

          <div className="d-grid gap-2 mt-auto">
            <Button
              variant="dark"
              className="rounded-pill py-2 fw-bold"
              onClick={() => handleShowPlan(project)}
            >
              <FaRocket className="me-2" />
              Build Roadmap
            </Button>
            {!isSaved && (
              <Button
                variant="outline-dark"
                className="rounded-pill py-2 border-2 fw-bold"
                onClick={() => saveProject(project)}
              >
                <Bookmark size={16} className="me-2" />
                Save Idea
              </Button>
            )}
          </div>
        </Card.Body>
      </Card>
    );
  };

  return (
    <div className="min-vh-100 bg-light">
      <Header />

      {/* Hero Section */}
      <div className="bg-dark text-white py-5 mb-5 shadow-lg">
        <Container>
          <Row className="align-items-center">
            <Col lg={7}>
              <h1 className="display-4 fw-bold mb-3">
                <span className="text-primary italic">Project</span> Lab
              </h1>
              <p className="lead opacity-75 mb-4">
                Don't just learn. Build something real. Our AI generates production-ready
                project ideas tailored to your unique skill level and goals.
              </p>
              <div className="d-flex gap-3">
                <Button
                  variant={activeTab === 'generate' ? 'primary' : 'outline-light'}
                  onClick={() => setActiveTab('generate')}
                  className="rounded-pill px-4"
                >
                  Generate
                </Button>
                <Button
                  variant={activeTab === 'templates' ? 'primary' : 'outline-light'}
                  onClick={() => setActiveTab('templates')}
                  className="rounded-pill px-4"
                >
                  Templates
                </Button>
                <Button
                  variant={activeTab === 'saved' ? 'primary' : 'outline-light'}
                  onClick={() => setActiveTab('saved')}
                  className="rounded-pill px-4"
                >
                  Saved ({savedProjects.length})
                </Button>
              </div>
            </Col>
            <Col lg={5} className="d-none d-lg-block">
              <div className="p-4 bg-primary bg-opacity-10 rounded-circle text-center" style={{ width: '300px', height: '300px', margin: '0 auto' }}>
                <FaRobot size={150} className="text-primary mt-4 opacity-50" />
              </div>
            </Col>
          </Row>
        </Container>
      </div>

      <Container>
        {error && <Alert variant="danger" className="rounded-4 shadow-sm border-0 mb-4" dismissible onClose={() => setError('')}>{error}</Alert>}
        {success && <Alert variant="success" className="rounded-4 shadow-sm border-0 mb-4" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

        {activeTab === 'generate' && (
          <>
            <Card className="border-0 shadow-sm rounded-4 mb-5 p-3">
              <Card.Body>
                <Form onSubmit={generateProjects}>
                  <Row className="g-4">
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label className="fw-bold small text-uppercase">Your Level</Form.Label>
                        <Form.Select
                          value={skillLevel}
                          onChange={(e) => setSkillLevel(e.target.value)}
                          className="rounded-3 py-2"
                        >
                          <option value="beginner">Beginner (Zero to Hero)</option>
                          <option value="intermediate">Intermediate (Leveling Up)</option>
                          <option value="advanced">Advanced (The Architect)</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={5}>
                      <Form.Group>
                        <Form.Label className="fw-bold small text-uppercase">Tech Stacks / Focus</Form.Label>
                        <Form.Control
                          placeholder="React, AI, BlockChain, Python..."
                          value={focusAreas}
                          onChange={(e) => setFocusAreas(e.target.value)}
                          className="rounded-3 py-2"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={3} className="d-flex align-items-end">
                      <Button
                        type="submit"
                        disabled={loading}
                        className="w-100 rounded-pill py-2 fw-bold shadow-sm"
                        style={{ height: '48px' }}
                      >
                        {loading ? <Spinner size="sm" className="me-2" /> : <Zap size={18} className="me-2" />}
                        {loading ? 'Thinking...' : 'Generate Lab'}
                      </Button>
                    </Col>
                  </Row>
                </Form>
              </Card.Body>
            </Card>

            <Row className="g-4">
              {projects.length > 0 ? (
                projects.map((project, idx) => (
                  <Col key={idx} md={6} lg={4}>
                    <ProjectCard project={project} />
                  </Col>
                ))
              ) : !loading && (
                <Col className="text-center py-5">
                  <div className="opacity-25 mb-4">
                    <FaCode size={80} />
                  </div>
                  <h3 className="fw-bold text-muted">Ready to build?</h3>
                  <p className="text-muted">Fill the form above to get tailored project ideas.</p>
                </Col>
              )}
            </Row>
          </>
        )}

        {activeTab === 'templates' && (
          <Row className="g-4">
            <Col md={12}>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="fw-bold m-0">Library Templates</h4>
                <div className="d-flex gap-2">
                  <Form.Control
                    size="sm"
                    placeholder="Search templates..."
                    value={templateSearch}
                    onChange={(e) => setTemplateSearch(e.target.value)}
                    className="rounded-pill"
                  />
                </div>
              </div>
            </Col>
            {projectTemplates.map((template, idx) => (
              <Col key={idx} md={6} lg={4}>
                <ProjectCard project={template as any} />
              </Col>
            ))}
          </Row>
        )}

        {activeTab === 'saved' && (
          <Row className="g-4">
            {savedProjects.length > 0 ? (
              savedProjects.map((project, idx) => (
                <Col key={idx} md={6} lg={4}>
                  <ProjectCard project={project} isSaved={true} />
                </Col>
              ))
            ) : (
              <Col className="text-center py-5">
                <Bookmark size={80} className="opacity-25 mb-4" />
                <h3 className="fw-bold text-muted">No saves yet</h3>
                <p className="text-muted">Save ideas from the generator to see them here.</p>
              </Col>
            )}
          </Row>
        )}
      </Container>

      {/* Implementation Plan Modal */}
      <Modal
        show={showPlanModal}
        onHide={() => setShowPlanModal(false)}
        size="lg"
        centered
        contentClassName="border-0 rounded-4 shadow-lg"
      >
        <Modal.Header closeButton className="border-0 px-4 pt-4">
          <Modal.Title className="fw-bold">
            {selectedProject?.title}
            <div className="small text-muted fw-normal mt-1">Implementation Roadmap</div>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="px-4 pb-4">
          {loadingPlan ? (
            <div className="text-center py-5">
              <Spinner animation="grow" variant="primary" className="mb-3" />
              <p className="text-muted">Architecting your implementation plan...</p>
            </div>
          ) : projectPlan ? (
            <>
              <div className="p-3 bg-light rounded-4 mb-4 border d-flex align-items-center">
                <div className="me-3 bg-white p-2 rounded-3 shadow-sm text-primary">
                  <Clock size={24} />
                </div>
                <div>
                  <div className="small text-muted text-uppercase fw-bold ls-1">Est. Build Time</div>
                  <div className="fw-bold h5 mb-0">{projectPlan.estimated_total_hours} Hours</div>
                </div>
              </div>

              <h6 className="fw-bold text-uppercase small text-muted mb-3">Milestones</h6>
              <div className="timeline-custom">
                {projectPlan.milestones.map((m, idx) => (
                  <div key={idx} className="d-flex mb-4">
                    <div className="me-3 text-center" style={{ width: '40px' }}>
                      <div className="bg-dark text-white rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm" style={{ width: '40px', height: '40px' }}>
                        {idx + 1}
                      </div>
                      {idx < projectPlan.milestones.length - 1 && (
                        <div className="bg-light mx-auto" style={{ width: '2px', height: '100%' }}></div>
                      )}
                    </div>
                    <div className="flex-grow-1 bg-white p-3 rounded-4 border shadow-sm">
                      <div className="d-flex justify-content-between">
                        <h6 className="fw-bold mb-2">{m.title}</h6>
                        <Badge bg="light" text="dark" className="border">{m.estimated_hours}h</Badge>
                      </div>
                      <ul className="small text-muted mb-0 ps-3">
                        {m.tasks.map((task, tIdx) => <li key={tIdx} className="mb-1">{task}</li>)}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>

              {projectPlan.technical_challenges.length > 0 && (
                <div className="mt-4">
                  <h6 className="fw-bold text-uppercase small text-muted mb-2">Technical Challenges</h6>
                  <div className="d-flex flex-wrap gap-2">
                    {projectPlan.technical_challenges.map((c, i) => (
                      <Badge key={i} bg="warning" text="dark" className="px-3 py-2 rounded-pill fw-normal">
                        <Info size={12} className="me-1" /> {c}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </Modal.Body>
        <Modal.Footer className="border-0 px-4 pb-4">
          <Button variant="dark" className="rounded-pill px-4" onClick={() => setShowPlanModal(false)}>
            Close Architect View
          </Button>
        </Modal.Footer>
      </Modal>

      <style jsx global>{`
        .ls-1 { letter-spacing: 1px; }
        .hover-up:hover { transform: translateY(-10px); }
        .transition-all { transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;  
          overflow: hidden;
        }
        .italic { font-style: italic; }
        .timeline-custom { position: relative; }
      `}</style>
    </div>
  );
}
