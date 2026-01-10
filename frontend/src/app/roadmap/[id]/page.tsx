'use client';

import { useEffect, useState, useRef, useMemo } from 'react';
import { Container, Row, Col, Card, Button, ProgressBar, Badge, Accordion, Spinner, Alert, Modal, Form, InputGroup, Nav, Tab } from 'react-bootstrap';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import Header from '@/components/Header';
import StarRating from '@/components/StarRating';
import { roadmapAPI, apiRequest } from '@/lib/api';
import { FaCheckCircle, FaLock, FaPlay, FaExternalLinkAlt, FaClock, FaBook, FaForward, FaStar, FaDownload, FaLink, FaPrint, FaSearch, FaFlask, FaRocket, FaLinkedin, FaBriefcase, FaUsers } from 'react-icons/fa';

interface Resource {
  id: string;
  title: string;
  url: string;
  description: string;
  estimated_hours: number;
  resource_type: string;
  status: string;
  order: number;
  completed_at?: string;
  time_spent_seconds?: number;
  opened_at?: string;
  rating?: number;
  rating_count?: number;
}

interface Module {
  id: string;
  title: string;
  description: string;
  skills_covered: string[];
  week_number?: number;
  resources: Resource[];
  estimated_total_hours: number;
  order: number;
  is_completed: boolean;
  concepts?: { title: string; explanation: string; code_snippet?: string }[];
  learning_outcomes?: string[];
  practice_tasks?: string[];
  mini_project?: string;
}

interface Roadmap {
  _id: string;
  user_id: string;
  target_role: string;
  skill_gaps: string[];
  modules: Module[];
  total_estimated_hours: number;
  deadline: string;
  progress_percentage: number;
  current_module_index: number;
  created_at: string;
  updated_at: string;
}

export default function RoadmapDetailPage() {
  const { user, userData, loading, token } = useAuth();
  const { showSuccess, showError } = useToast();
  const router = useRouter();
  const params = useParams();
  const roadmapId = params.id as string;

  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [loadingRoadmap, setLoadingRoadmap] = useState(true);
  const [error, setError] = useState('');
  const [activeAccordionKey, setActiveAccordionKey] = useState<string | null>(null);

  // Module summary state
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [moduleSummaries, setModuleSummaries] = useState<any[]>([]);

  // Rating state
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingResource, setRatingResource] = useState<Resource | null>(null);
  const [userRating, setUserRating] = useState(0);
  const [ratingComment, setRatingComment] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);

  // Time tracking state
  const [activeResource, setActiveResource] = useState<{ moduleId: string; resourceId: string } | null>(null);
  const [timeSpent, setTimeSpent] = useState<Record<string, number>>({});
  const timeIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [hasFetched, setHasFetched] = useState(false);

  const [openedResource, setOpenedResource] = useState<{ url: string; title: string; moduleId: string; resourceId: string } | null>(null);
  const [activeModuleForContent, setActiveModuleForContent] = useState<string | null>(null);
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});

  // New: Custom Embed & Download State
  const [showEmbedModal, setShowEmbedModal] = useState(false);
  const [customEmbedUrl, setCustomEmbedUrl] = useState('');
  const [customEmbedTitle, setCustomEmbedTitle] = useState('');
  const [sidebarTab, setSidebarTab] = useState<'curriculum' | 'lab' | 'career'>('curriculum');

  const handlePrint = () => {
    window.print();
  };

  // Career Portal state
  const [careerTab, setCareerTab] = useState<'jobs' | 'networking'>('jobs');
  const [jobs, setJobs] = useState<any[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(false);

  // Mock function to fetch jobs based on skills
  const fetchJobsForSkills = async (skills: string[]) => {
    if (!skills || skills.length === 0) return;
    setLoadingJobs(true);
    // Simulate API call to fetch jobs from LinkedIn/Naukri
    setTimeout(() => {
      const mockJobs = [
        {
          id: 1,
          title: `${skills[0]} Developer`,
          company: 'TechCorp Solutions',
          location: 'Remote',
          type: 'Full-time',
          platform: 'LinkedIn',
          url: 'https://www.linkedin.com/jobs',
          posted: '2 days ago',
          logo: 'https://cdn-icons-png.flaticon.com/512/174/174857.png'
        },
        {
          id: 2,
          title: `Junior ${skills[1] || skills[0]} Engineer`,
          company: 'Innovate AI',
          location: 'Bangalore, India',
          type: 'Internship',
          platform: 'Naukri',
          url: 'https://www.naukri.com',
          posted: '1 day ago',
          logo: 'https://www.naukri.com/favicon.ico'
        },
        {
          id: 3,
          title: `Associate ${skills[0]} Specialist`,
          company: 'Global Systems',
          location: 'Hyderabad, India',
          type: 'Full-time',
          platform: 'LinkedIn',
          url: 'https://www.linkedin.com/jobs',
          posted: '5 hours ago',
          logo: 'https://cdn-icons-png.flaticon.com/512/174/174857.png'
        }
      ];
      setJobs(mockJobs);
      setLoadingJobs(false);
    }, 1500);
  };

  // Effect to fetch jobs when a module is activated
  useEffect(() => {
    if (activeModuleForContent && roadmap) {
      const module = roadmap.modules.find(m => m.id === activeModuleForContent);
      if (module && module.skills_covered) {
        fetchJobsForSkills(module.skills_covered);
      }
    }
  }, [activeModuleForContent, roadmap]);

  const handleDownloadRoadmap = () => {
    if (!roadmap) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(roadmap, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `${roadmap.target_role.replace(/\s+/g, '_')}_Roadmap.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    showSuccess('Roadmap downloaded successfully!');
  };

  const handleQuickEmbed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmbedUrl) return;

    // Create a temporary "opened resource" view for this URL
    setOpenedResource({
      url: customEmbedUrl,
      title: customEmbedTitle || 'Custom Embedded Resource',
      moduleId: 'custom',
      resourceId: 'custom-' + Date.now()
    });
    setShowEmbedModal(false);
    setCustomEmbedUrl('');
    setCustomEmbedTitle('');
  };

  // Load completed tasks from localStorage
  useEffect(() => {
    if (roadmapId) {
      const saved = localStorage.getItem(`tasks-${roadmapId}`);
      if (saved) {
        try {
          setCompletedTasks(JSON.parse(saved));
        } catch (e) {
          console.error('Failed to parse saved tasks');
        }
      }
    }
  }, [roadmapId]);

  const toggleTask = (taskId: string) => {
    setCompletedTasks(prev => {
      const next = { ...prev, [taskId]: !prev[taskId] };
      localStorage.setItem(`tasks-${roadmapId}`, JSON.stringify(next));
      return next;
    });
  };

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
      return;
    }

    if (!loading && userData?._id && !hasFetched) {
      fetchRoadmap();
    }
  }, [user, loading, userData?._id, hasFetched]);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (timeIntervalRef.current) {
        clearInterval(timeIntervalRef.current);
      }
    };
  }, []);

  const fetchRoadmap = async (showLoading = true) => {
    if (!userData?._id) {
      setLoadingRoadmap(false);
      return;
    }

    try {
      if (showLoading) {
        setLoadingRoadmap(true);
      }
      setHasFetched(true);
      const roadmaps = await roadmapAPI.getUserRoadmaps(userData._id, token || '');

      // Find the specific roadmap by ID from the array
      const foundRoadmap = Array.isArray(roadmaps)
        ? roadmaps.find(r => r._id === params.id)
        : roadmaps;

      if (!foundRoadmap) {
        setError('Roadmap not found');
        setLoadingRoadmap(false);
        return;
      }

      // Force re-render by deep cloning (shallow copy doesn't work for nested arrays)
      const clonedRoadmap = JSON.parse(JSON.stringify(foundRoadmap));
      setRoadmap(clonedRoadmap);

      // Set default active view on first load
      if (activeAccordionKey === null) {
        const currentIndex = String(foundRoadmap.current_module_index || 0);
        setActiveAccordionKey(currentIndex);
        if (foundRoadmap.modules && foundRoadmap.modules[foundRoadmap.current_module_index || 0]) {
          setActiveModuleForContent(foundRoadmap.modules[foundRoadmap.current_module_index || 0].id);
        }
      }

      // Initialize time spent from backend
      setTimeSpent(prev => {
        const newTimeSpent: Record<string, number> = {};
        (foundRoadmap.modules || []).forEach((module: Module) => {
          (module.resources || []).forEach((resource: Resource) => {
            const key = `${module.id}-${resource.id}`;
            if (activeResource?.moduleId === module.id && activeResource?.resourceId === resource.id) {
              newTimeSpent[key] = prev[key] || resource.time_spent_seconds || 0;
            } else {
              newTimeSpent[key] = resource.time_spent_seconds || 0;
            }
          });
        });
        return newTimeSpent;
      });

      setError('');
    } catch (err: any) {
      console.error('Error fetching roadmap:', err);
      setError(err.message || 'Failed to load roadmap');
    } finally {
      setLoadingRoadmap(false);
    }
  };

  const handleOpenResource = async (moduleId: string, resourceId: string, url: string) => {
    if (!roadmap?._id) return;
    try {
      await roadmapAPI.openResource(roadmap._id, moduleId, resourceId, token || '');
      setActiveResource({ moduleId, resourceId });
      if (timeIntervalRef.current) clearInterval(timeIntervalRef.current);

      timeIntervalRef.current = setInterval(async () => {
        const key = `${moduleId}-${resourceId}`;
        setTimeSpent(prev => {
          const currentTime = prev[key] || 0;
          const newTime = currentTime + 1;
          if (newTime % 30 === 0) {
            roadmapAPI.updateTimeSpent(roadmap._id, moduleId, resourceId, newTime, token || '')
              .then((result: any) => { if (result?.auto_completed) fetchRoadmap(false); })
              .catch((err: any) => console.error('Failed to update time:', err));
          }
          return { ...prev, [key]: newTime };
        });
      }, 1000);

      let validatedUrl = url;
      let resourceTitle = '';
      for (const mod of roadmap.modules) {
        if (mod.id === moduleId) {
          for (const res of mod.resources) {
            if (res.id === resourceId) {
              resourceTitle = res.title;
              break;
            }
          }
          break;
        }
      }
      setOpenedResource({ url: validatedUrl, title: resourceTitle, moduleId, resourceId });
    } catch (err: any) {
      setError(err.message || 'Failed to open resource');
    }
  };

  const handleCompleteResource = async (moduleId: string, resourceId: string, event?: React.MouseEvent) => {
    if (!roadmap?._id) return;
    if (event) event.preventDefault();
    try {
      if (activeResource?.moduleId === moduleId && activeResource?.resourceId === resourceId) {
        if (timeIntervalRef.current) clearInterval(timeIntervalRef.current);
        setActiveResource(null);
      }
      const result = await roadmapAPI.completeResource(roadmap._id, moduleId, resourceId, token || '');
      if (result.module_summaries && result.module_summaries.length > 0) {
        setModuleSummaries(result.module_summaries);
        setShowSummaryModal(true);
      }
      await fetchRoadmap(false);
      showSuccess('Resource completed successfully!');
    } catch (err: any) {
      showError(err.message || 'Failed to complete resource');
    }
  };

  const handleSkipResource = async (moduleId: string, resourceId: string, event?: React.MouseEvent) => {
    if (!roadmap?._id) return;
    if (event) event.preventDefault();
    try {
      if (activeResource?.moduleId === moduleId && activeResource?.resourceId === resourceId) {
        if (timeIntervalRef.current) clearInterval(timeIntervalRef.current);
        setActiveResource(null);
      }
      const result = await roadmapAPI.skipResource(roadmap._id, moduleId, resourceId, token || '');
      if (result.module_summaries && result.module_summaries.length > 0) {
        setModuleSummaries(result.module_summaries);
        setShowSummaryModal(true);
      }
      await fetchRoadmap(false);
      showSuccess('Resource skipped successfully!');
    } catch (err: any) {
      showError(err.message || 'Failed to skip resource');
    }
  };

  const handleSkipModule = async (moduleId: string) => {
    if (!roadmap?._id) return;
    if (!confirm('Are you sure you want to skip this entire module?')) return;
    try {
      if (activeResource?.moduleId === moduleId) {
        if (timeIntervalRef.current) clearInterval(timeIntervalRef.current);
        setActiveResource(null);
      }
      const result = await roadmapAPI.skipResource(roadmap._id, moduleId, 'all', token || '');
      if (result.module_summaries && result.module_summaries.length > 0) {
        setModuleSummaries(result.module_summaries);
        setShowSummaryModal(true);
      }
      await fetchRoadmap(false);
      showSuccess('Module skipped successfully!');
    } catch (err: any) {
      showError(err.message || 'Failed to skip module');
    }
  };

  const handleRateResource = (resource: Resource) => {
    setRatingResource(resource);
    setUserRating(0);
    setRatingComment('');
    setShowRatingModal(true);
  };

  const submitRating = async () => {
    if (!ratingResource || userRating === 0) return;
    try {
      setSubmittingRating(true);
      await apiRequest(`/api/roadmaps/${roadmapId}/rate-resource?user_id=${userData!._id}&resource_url=${encodeURIComponent(ratingResource.url)}`, {
        method: 'POST',
        body: JSON.stringify({ rating: userRating, comment: ratingComment || undefined })
      });
      showSuccess('Rating submitted successfully!');
      setShowRatingModal(false);
      await fetchRoadmap(false);
    } catch (error) {
      showError('Failed to submit rating');
    } finally {
      setSubmittingRating(false);
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hours > 0) return `${hours}h ${minutes}m ${secs}s`;
    if (minutes > 0) return `${minutes}m ${secs}s`;
    return `${secs}s`;
  };

  const PROVIDERS = [
    {
      match: (url: string) => url.includes('youtube.com') || url.includes('youtu.be'), getEmbedUrl: (url: string) => {
        let videoId = '';
        if (url.includes('v=')) videoId = url.split('v=')[1]?.split('&')[0];
        else if (url.includes('youtu.be/')) videoId = url.split('youtu.be/')[1]?.split(/[?\/]/)[0];
        return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
      }
    }
  ];

  const getEmbeddableUrl = (url: string) => {
    if (!url || typeof url !== 'string') return { url, canEmbed: false };
    for (const p of PROVIDERS) {
      if (p.match(url)) {
        const embed = p.getEmbedUrl(url);
        if (embed) return { url: embed, canEmbed: true };
      }
    }
    return { url, canEmbed: true };
  };

  const EmbeddableFrame = useMemo(() => {
    return function FrameComponent({ src, title, fallbackUrl }: { src: string; title?: string; fallbackUrl: string }) {
      const [loadingFrame, setLoadingFrame] = useState(true);
      const [failed, setFailed] = useState(false);
      return (
        <div className="w-100 h-100 position-relative d-flex flex-column">
          {loadingFrame && !failed && <div className="p-3 text-center"><Spinner animation="border" /><span className="ms-2">Loading...</span></div>}
          <iframe src={src} title={title} className="w-100 h-100 border-0" onLoad={() => setLoadingFrame(false)} onError={() => setFailed(true)} allowFullScreen />
          {failed && <Alert variant="warning">Embedding failed. <a href={fallbackUrl} target="_blank">Open in new tab</a></Alert>}
        </div>
      );
    };
  }, []);

  if (loading || loadingRoadmap) return (
    <>
      <Header />
      <div className="d-flex align-items-center justify-content-center" style={{ height: '80vh' }}>
        <Spinner animation="border" variant="primary" />
      </div>
    </>
  );

  if (error || !roadmap) return (
    <>
      <Header />
      <Container className="py-5">
        <Alert variant="danger">{error || 'Roadmap not found'}</Alert>
        <Button onClick={() => router.push('/roadmap')}>Back</Button>
      </Container>
    </>
  );

  const completedModulesCount = (roadmap.modules || []).filter(m => m.is_completed).length;
  const totalModulesCount = (roadmap.modules || []).length;

  return (
    <>
      <Header />
      <Container fluid className="py-3">
        {(openedResource || activeModuleForContent) ? (
          <Row className="g-0 border rounded shadow-lg overflow-hidden" style={{ height: 'calc(100vh - 120px)', minHeight: '600px' }}>
            <Col md={3} className="bg-white border-end d-flex flex-column h-100 sidebar-container" style={{ minWidth: '320px' }}>
              <div className="p-3 border-bottom d-flex align-items-center justify-content-between">
                <h6 className="mb-0 fw-bold d-flex align-items-center gap-2"><div className="bg-primary rounded p-1"><FaBook className="text-white" size={14} /></div> Curriculum</h6>
                <Button variant="link" size="sm" onClick={() => router.push('/roadmap')}>Exit</Button>
              </div>
              <div className="d-flex bg-light p-1 border-bottom">
                <Button variant={sidebarTab === 'curriculum' ? 'white' : 'link'} className={`flex-grow-1 py-1 rounded-0 ${sidebarTab === 'curriculum' ? 'bg-white shadow-sm fw-bold' : ''}`} onClick={() => setSidebarTab('curriculum')}>MAP</Button>
                <Button variant={sidebarTab === 'lab' ? 'white' : 'link'} className={`flex-grow-1 py-1 rounded-0 ${sidebarTab === 'lab' ? 'bg-white shadow-sm fw-bold' : ''}`} onClick={() => setSidebarTab('lab')}>LAB</Button>
                <Button variant={sidebarTab === 'career' ? 'white' : 'link'} className={`flex-grow-1 py-1 rounded-0 ${sidebarTab === 'career' ? 'bg-white shadow-sm fw-bold' : ''}`} onClick={() => setSidebarTab('career')}>CAREER</Button>
              </div>
              <div className="flex-grow-1 overflow-auto bg-light custom-scrollbar">
                {sidebarTab === 'curriculum' ? (
                  <Accordion activeKey={activeAccordionKey || "0"} onSelect={(k) => { if (k) { setActiveAccordionKey(k as string); const idx = parseInt(k as string); if (roadmap.modules[idx]) { setActiveModuleForContent(roadmap.modules[idx].id); setOpenedResource(null); } } }} flush>
                    {roadmap.modules.map((m, idx) => (
                      <Accordion.Item key={m.id} eventKey={String(idx)} className="border-0 mb-2 rounded bg-white mx-2 mt-2">
                        <Accordion.Header className="small fw-bold">{idx + 1}. {m.title}</Accordion.Header>
                        <Accordion.Body className="p-1">
                          <div className={`p-2 mb-1 rounded small cursor-pointer ${activeModuleForContent === m.id && !openedResource ? 'bg-primary text-white shadow' : 'hover-bg-light'}`} onClick={() => { setActiveModuleForContent(m.id); setOpenedResource(null); }}>
                            <FaBook className="me-2" /> Notes
                          </div>
                          {m.resources.map((r, rIdx) => (
                            <div key={r.id} className={`p-2 mb-1 rounded small cursor-pointer ${openedResource?.resourceId === r.id ? 'bg-primary bg-opacity-10 border-start border-primary border-3' : 'hover-bg-light'}`} onClick={() => handleOpenResource(m.id, r.id, r.url)}>
                              {r.resource_type === 'video' ? '📺' : '📄'} {r.title}
                            </div>
                          ))}
                        </Accordion.Body>
                      </Accordion.Item>
                    ))}
                  </Accordion>
                ) : sidebarTab === 'lab' ? (
                  <div className="p-3">
                    <Form onSubmit={handleQuickEmbed}>
                      <Form.Group className="mb-3">
                        <Form.Label className="small fw-bold">Embed URL</Form.Label>
                        <InputGroup size="sm">
                          <Form.Control placeholder="https://..." value={customEmbedUrl} onChange={(e) => setCustomEmbedUrl(e.target.value)} />
                          <Button type="submit" variant="primary"><FaLink /></Button>
                        </InputGroup>
                      </Form.Group>
                    </Form>
                  </div>
                ) : (
                  <div className="p-3">
                    <h6 className="fw-bold mb-3 d-flex align-items-center gap-2"><FaBriefcase className="text-primary" /> Opportunities</h6>
                    {loadingJobs ? (
                      <div className="text-center py-4"><Spinner animation="border" size="sm" /></div>
                    ) : (
                      <div className="vstack gap-3">
                        {jobs.map(j => (
                          <Card key={j.id} className="border-0 shadow-sm bg-white overflow-hidden">
                            <Card.Body className="p-2">
                              <div className="d-flex align-items-center gap-2 mb-1">
                                <img src={j.logo} style={{ width: '16px' }} alt="" />
                                <span className="x-small fw-bold text-primary">{j.platform}</span>
                              </div>
                              <div className="small fw-bold text-truncate">{j.title}</div>
                              <div className="x-small text-muted">{j.company}</div>
                              <Button variant="link" size="sm" className="p-0 mt-1 x-small text-decoration-none" href={j.url} target="_blank">View Listing →</Button>
                            </Card.Body>
                          </Card>
                        ))}
                        <hr className="my-2" />
                        <Card className="border-0 bg-primary bg-opacity-10 p-3">
                          <h6 className="x-small fw-bold mb-2">Connect with Experts</h6>
                          <Button variant="primary" size="sm" className="w-100 x-small" href={`https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent((roadmap.modules.find(m => m.id === activeModuleForContent)?.skills_covered || []).join(' '))}`} target="_blank"><FaLinkedin className="me-1" /> LinkedIn</Button>
                        </Card>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Col>
            <Col md={9} className="p-0 d-flex flex-column h-100 bg-white">
              {openedResource ? (
                <>
                  <div className="bg-white border-bottom p-3 d-flex justify-content-between align-items-center shadow-sm">
                    <div className="d-flex align-items-center gap-2 overflow-hidden">
                      <h6 className="mb-0 fw-bold text-truncate">{openedResource.title}</h6>
                    </div>
                    <div className="d-flex gap-2">
                      <Button variant="success" size="sm" onClick={(e) => handleCompleteResource(openedResource.moduleId, openedResource.resourceId, e)}>Complete</Button>
                      <Button variant="outline-light" size="sm" className="text-muted border" onClick={() => window.open(openedResource.url, '_blank')}><FaExternalLinkAlt /></Button>
                    </div>
                  </div>
                  <div className="flex-grow-1">
                    <EmbeddableFrame src={getEmbeddableUrl(openedResource.url).url} title={openedResource.title} fallbackUrl={openedResource.url} key={openedResource.url} />
                  </div>
                </>
              ) : activeModuleForContent ? (
                <div className="p-0 flex-grow-1 overflow-auto custom-scrollbar">
                  {(() => {
                    const module = roadmap.modules.find(m => m.id === activeModuleForContent);
                    if (!module) return null;
                    return (
                      <>
                        <div className="p-5 text-white module-header-gradient">
                          <Badge bg="white" text="primary" className="mb-2">MODULE OVERVIEW</Badge>
                          <h1 className="fw-bold">{module.title}</h1>
                          <p className="lead opacity-90">{module.description}</p>
                        </div>
                        <div className="p-5">
                          <Row className="g-4">
                            <Col lg={8}>
                              <h4 className="fw-bold mb-4">Concepts</h4>
                              <div className="vstack gap-3">
                                {(module.concepts || []).map((c, i) => (
                                  <Card key={i} className="border-0 bg-light">
                                    <Card.Body>
                                      <h5 className="fw-bold">{c.title}</h5>
                                      <p className="mb-0 opacity-75">{c.explanation}</p>
                                    </Card.Body>
                                  </Card>
                                ))}
                              </div>
                            </Col>
                            <Col lg={4}>
                              <Card className="border-0 shadow-sm mb-4">
                                <Card.Body className="p-4">
                                  <h6 className="fw-bold">Start Learning</h6>
                                  <Button variant="primary" className="w-100 mt-2" onClick={() => handleOpenResource(module.id, module.resources[0].id, module.resources[0].url)}>Launch First Lesson</Button>
                                </Card.Body>
                              </Card>
                            </Col>
                          </Row>

                          {/* Career Portal Section */}
                          <div className="mt-5 pt-5 border-top">
                            <h3 className="fw-bold mb-4">Career & Networking Portal</h3>
                            <Tab.Container activeKey={careerTab} onSelect={(k: any) => setCareerTab(k)}>
                              <Nav variant="pills" className="bg-light p-1 rounded-pill mb-4" style={{ width: 'fit-content' }}>
                                <Nav.Item><Nav.Link eventKey="jobs" className="rounded-pill"><FaBriefcase className="me-2" /> Jobs</Nav.Link></Nav.Item>
                                <Nav.Item><Nav.Link eventKey="networking" className="rounded-pill"><FaLinkedin className="me-2" /> Networking</Nav.Link></Nav.Item>
                              </Nav>
                              <Tab.Content>
                                <Tab.Pane eventKey="jobs">
                                  {loadingJobs ? <Spinner animation="border" /> : (
                                    <Row className="g-3">
                                      {jobs.map(j => (
                                        <Col md={6} key={j.id}>
                                          <Card className="h-100 border-0 shadow-sm">
                                            <Card.Body>
                                              <div className="d-flex justify-content-between mb-2">
                                                <img src={j.logo} style={{ width: '24px' }} alt="" />
                                                <Badge bg="primary">{j.platform}</Badge>
                                              </div>
                                              <h6 className="fw-bold">{j.title}</h6>
                                              <p className="small text-muted mb-3">{j.company} • {j.location}</p>
                                              <Button variant="outline-primary" size="sm" className="w-100" href={j.url} target="_blank">View Job</Button>
                                            </Card.Body>
                                          </Card>
                                        </Col>
                                      ))}
                                    </Row>
                                  )}
                                </Tab.Pane>
                                <Tab.Pane eventKey="networking">
                                  <Card className="border-0 bg-primary bg-opacity-10 p-5 text-center">
                                    <FaUsers size={48} className="text-primary mb-3 mx-auto" />
                                    <h5 className="fw-bold">Connect with {(module.skills_covered || []).join(', ')} Experts</h5>
                                    <p className="text-muted small">Building a network is key to landing your dream job.</p>
                                    <div className="d-flex gap-2 justify-content-center mt-3">
                                      <Button variant="primary" size="sm" href={`https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent((module.skills_covered || []).join(' '))}`} target="_blank"><FaLinkedin className="me-2" /> LinkedIn Mentors</Button>
                                    </div>
                                  </Card>
                                </Tab.Pane>
                              </Tab.Content>
                            </Tab.Container>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              ) : null}
            </Col>
          </Row>
        ) : (
          <div>
            <Button variant="outline-secondary" onClick={() => router.push('/roadmap')} className="mb-3">← Back</Button>
            <h1 className="fw-bold">{roadmap.target_role}</h1>
            <Card className="mb-4 p-4 border-0 shadow-sm">
              <h5>Progress: {Math.round(roadmap.progress_percentage)}%</h5>
              <ProgressBar now={roadmap.progress_percentage} className="mt-2" />
            </Card>
            <Accordion activeKey={activeAccordionKey} onSelect={(k) => setActiveAccordionKey(k as string)}>
              {roadmap.modules.map((m, i) => (
                <Accordion.Item key={m.id} eventKey={String(i)} className="mb-3 border-0 shadow-sm overflow-hidden rounded">
                  <Accordion.Header className="fw-bold">Module {i + 1}: {m.title}</Accordion.Header>
                  <Accordion.Body>
                    <p>{m.description}</p>
                    <div className="d-flex flex-wrap gap-2 mb-3">
                      {(m.skills_covered || []).map((s, idx) => <Badge key={idx} bg="info">{s}</Badge>)}
                    </div>
                    <div className="vstack gap-2">
                      {m.resources.map(r => (
                        <div key={r.id} className="d-flex justify-content-between align-items-center p-2 border rounded">
                          <div><strong>{r.title}</strong></div>
                          <Button size="sm" onClick={() => handleOpenResource(m.id, r.id, r.url)}>Start</Button>
                        </div>
                      ))}
                    </div>
                  </Accordion.Body>
                </Accordion.Item>
              ))}
            </Accordion>
          </div>
        )}
      </Container>
    </>
  );
}
