'use client';

import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Badge, Spinner, Alert, ProgressBar } from 'react-bootstrap';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { FaUpload, FaTrash, FaFileAlt, FaCheckCircle, FaTimesCircle, FaTrophy, FaChartLine, FaExclamationTriangle, FaDownload, FaRobot } from 'react-icons/fa';
import Header from '@/components/Header';
import ResumeUpload from '@/components/ResumeUpload';
import { userAPI, skillsAPI } from '@/lib/api';
import { CareerRole } from '@/lib/types';

export default function ProfilePage() {
  const { user, userData, loading, token, refreshUserData } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [roles, setRoles] = useState<CareerRole[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // ATS Checker State
  const [checkingATS, setCheckingATS] = useState(false);
  const [atsAnalysis, setAtsAnalysis] = useState<any>(null);
  const [atsError, setAtsError] = useState('');

  useEffect(() => {
    console.log('🔍 Profile Page Mounted');
    console.log('📦 Token from context:', token ? `${token.substring(0, 20)}...` : 'NONE');
    console.log('👤 User:', user?.email);
    console.log('📝 User Data:', userData?.email);
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router, token]);

  useEffect(() => {
    if (userData) {
      setName(userData.name);
      setTargetRole(userData.target_role_id || '');
      setPhoneNumber(userData.phone_number || '');
      setLinkedinUrl(userData.linkedin_url || '');
      setGithubUrl(userData.github_url || '');
      fetchRoles();
    }
  }, [userData]);

  const fetchRoles = async () => {
    try {
      const data = await skillsAPI.getCareerRoles();
      setRoles(data);
    } catch (error) {
      console.error('Error fetching roles:', error);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('💾 Saving profile...');
    console.log('📦 Token available:', token ? `${token.substring(0, 20)}...` : 'NONE');
    try {
      setSaving(true);
      setError('');
      console.log('🔄 Calling updateUser with token:', token ? '✅ YES' : '❌ NO');
      await userAPI.updateUser(userData!._id, {
        name,
        target_role_id: targetRole || null,
        phone_number: phoneNumber || null,
        linkedin_url: linkedinUrl || null,
        github_url: githubUrl || null,
      }, token || '');
      console.log('✅ updateUser succeeded, refreshing user data...');
      await refreshUserData();
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      console.error('❌ Error:', err.message);
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCheckATS = async () => {
    if (!userData?.has_resume) return;

    const roleTitle = roles.find(r => r._id === targetRole)?.title || 'Selected Role';

    try {
      setCheckingATS(true);
      setAtsError('');
      const result = await userAPI.checkATS(userData._id, roleTitle, token || '');
      setAtsAnalysis(result);
    } catch (err: any) {
      setAtsError(err.response?.data?.detail || 'Failed to analyze resume. Please try again.');
    } finally {
      setCheckingATS(false);
    }
  };

  const handleDownloadOptimizedResume = async () => {
    try {
      setSaving(true);
      setError('');
      const blob = await userAPI.downloadOptimizedResume(userData!._id, token || '');

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Optimized_Resume_${userData!.name.replace(/\s+/g, '_')}.docx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      setMessage('Optimized resume downloaded! You can open it and save as PDF.');
      setTimeout(() => setMessage(''), 5000);
    } catch (err: any) {
      console.error('Resume gen error:', err);
      const serverError = err.response?.data?.detail || 'Failed to generate and download optimized resume';
      setError(serverError);
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadResume = async () => {
    try {
      setSaving(true);
      const blob = await userAPI.downloadResume(userData!._id, token || '');
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = userData!.resume_filename || 'resume.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      setMessage('Resume download started!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setError('Failed to download resume');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !userData) {
    return (
      <>
        <Header />
        <div className="loading-screen">
          <Spinner animation="border" variant="primary" />
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <Container className="py-5">
        <Row>
          <Col lg={8} className="mx-auto">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 className="mb-0">Profile Settings</h2>
              {/* Theme toggle could go here if not already in header */}
            </div>

            {message && <Alert variant="success" className="rounded-pill px-4">{message}</Alert>}
            {error && <Alert variant="danger" className="rounded-pill px-4">{error}</Alert>}

            {/* Profile Information */}
            <Card className="mb-4 border-0 shadow-sm overflow-hidden rounded-lg">
              <Card.Header className="bg-gradient text-white border-0 py-3">
                <h5 className="mb-0 fw-bold">General Information</h5>
              </Card.Header>
              <Card.Body className="p-4">
                <Form onSubmit={handleUpdateProfile}>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Full Name</Form.Label>
                        <Form.Control
                          className="bg-light border-0"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          placeholder="Your full name"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Email Address</Form.Label>
                        <Form.Control
                          className="bg-light border-0"
                          type="email"
                          value={userData.email}
                          disabled
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Phone Number</Form.Label>
                        <Form.Control
                          className="bg-light border-0"
                          type="tel"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          placeholder="+1 (555) 123-4567"
                        />
                        <Form.Text className="text-muted">
                          Optional - for recruiters to contact you
                        </Form.Text>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>LinkedIn Profile</Form.Label>
                        <Form.Control
                          className="bg-light border-0"
                          type="url"
                          value={linkedinUrl}
                          onChange={(e) => setLinkedinUrl(e.target.value)}
                          placeholder="https://linkedin.com/in/yourprofile"
                        />
                        <Form.Text className="text-muted">
                          Your LinkedIn profile URL
                        </Form.Text>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>GitHub Profile</Form.Label>
                        <Form.Control
                          className="bg-light border-0"
                          type="url"
                          value={githubUrl}
                          onChange={(e) => setGithubUrl(e.target.value)}
                          placeholder="https://github.com/yourusername"
                        />
                        <Form.Text className="text-muted">
                          Your GitHub profile URL
                        </Form.Text>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mb-4">
                    <Form.Label>Target Career Role</Form.Label>
                    <Form.Select
                      className="bg-light border-0"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                    >
                      <option value="">Select a career paths...</option>
                      {roles.map((role) => (
                        <option key={role._id} value={role._id}>
                          {role.title}
                        </option>
                      ))}
                    </Form.Select>
                    <Form.Text className="text-muted">
                      We'll tailor your roadmaps and ATS analysis to this role.
                    </Form.Text>
                  </Form.Group>

                  <Button variant="primary" type="submit" disabled={saving} className="rounded-pill px-4 fw-bold">
                    {saving ? <><Spinner size="sm" className="me-2" /> Saving...</> : 'Save Changes'}
                  </Button>
                </Form>
              </Card.Body>
            </Card>

            {/* Resume Card */}
            <Card className="mb-4 border-0 shadow-sm rounded-lg overflow-hidden">
              <Card.Header className="bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
                <h5 className="mb-0 fw-bold">Resume Management</h5>
                {userData.has_resume && (
                  <div className="d-flex gap-3">
                    <Button
                      variant="link"
                      className="text-primary p-0 text-decoration-none small fw-bold"
                      onClick={handleDownloadResume}
                      disabled={saving}
                    >
                      <FaDownload className="me-1" /> Download
                    </Button>
                    <Button
                      variant="link"
                      className="text-danger p-0 text-decoration-none small fw-bold"
                      onClick={async () => {
                        if (window.confirm('Are you sure you want to delete your resume?')) {
                          try {
                            await userAPI.deleteResume(userData._id, token || '');
                            await refreshUserData();
                            setMessage('Resume deleted successfully');
                            setTimeout(() => setMessage(''), 3000);
                          } catch (err: any) {
                            setError(err.message || 'Failed to delete resume');
                          }
                        }
                      }}
                    >
                      <FaTrash className="me-1" /> Remove
                    </Button>
                  </div>
                )}
              </Card.Header>
              <Card.Body className="p-4">
                {userData.has_resume ? (
                  <div className="resume-display p-4 rounded-lg bg-light border d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center">
                      <div className="bg-white p-3 rounded-circle shadow-sm me-4 text-primary">
                        <FaFileAlt size={32} />
                      </div>
                      <div>
                        <h6 className="fw-bold text-dark mb-1 text-truncate" style={{ maxWidth: '250px' }}>
                          {userData.resume_filename}
                        </h6>
                        <Badge bg="success" className="rounded-pill px-3">Active Resume</Badge>
                      </div>
                    </div>
                    <ResumeUpload
                      compact
                      customLabel="Replace File"
                      variant="outline-primary"
                      onSuccess={() => {
                        refreshUserData();
                        setMessage('Resume updated successfully!');
                        setTimeout(() => setMessage(''), 3000);
                      }}
                    />
                  </div>
                ) : (
                  <div className="text-center p-5 border-dashed rounded-lg bg-light">
                    <ResumeUpload
                      onSuccess={() => {
                        refreshUserData();
                        setMessage('Resume uploaded and processed!');
                        setTimeout(() => setMessage(''), 3000);
                      }}
                    />
                  </div>
                )}
              </Card.Body>
              {userData.has_resume && (
                <Card.Footer className="bg-white border-top-0 px-4 pb-4 pt-0">
                  <Row className="g-3">
                    <Col md={12}>
                      <Button
                        variant="primary"
                        className="w-100 rounded-pill py-3 fw-bold shadow mb-2"
                        onClick={handleDownloadOptimizedResume}
                        disabled={saving}
                      >
                        {saving ? <><Spinner size="sm" className="me-2" /> Generating...</> : <><FaFileAlt className="me-2" /> Download AI-Optimized Resume</>}
                      </Button>
                      <small className="text-muted d-block text-center mb-3">
                        Includes your latest learned skills: {userData.current_skills.slice(0, 3).map(s => s.name).join(', ')}...
                      </small>
                    </Col>
                    <Col md={6}>
                      <Button
                        variant="info"
                        className="w-100 rounded-pill py-2 fw-bold text-white shadow-sm"
                        onClick={handleCheckATS}
                        disabled={checkingATS || !targetRole}
                      >
                        {checkingATS ? <><Spinner size="sm" className="me-2" /> Analyzing...</> : '🔍 Check ATS Score'}
                      </Button>
                    </Col>
                    <Col md={6}>
                      <Button
                        variant="link"
                        className="w-100 rounded-pill py-2 shadow-sm fw-bold border text-decoration-none"
                        onClick={() => router.push('/roadmap/new')}
                      >
                        🚀 New Roadmap
                      </Button>
                    </Col>
                  </Row>
                  {!targetRole && (
                    <small className="text-danger d-block text-center mt-2">
                      Please select a target role above to check ATS compatibility.
                    </small>
                  )}
                </Card.Footer>
              )}
            </Card>

            {/* ATS Analysis Results */}
            {atsAnalysis && (
              <Card className="mb-4 border-0 shadow-lg achievement-card unlocked">
                <Card.Body className="p-4">
                  {/* Header with Compatibility Badge */}
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                      <h5 className="fw-bold mb-1">🎯 ATS Analysis Results</h5>
                      {atsAnalysis.estimated_ranking && (
                        <small className="text-muted">
                          <FaTrophy className="me-1" />
                          Estimated Ranking: <strong>{atsAnalysis.estimated_ranking}</strong>
                        </small>
                      )}
                    </div>
                    <Badge
                      bg={atsAnalysis.ats_compatibility === 'High' ? 'success' : atsAnalysis.ats_compatibility === 'Medium' ? 'warning' : 'danger'}
                      className="rounded-pill px-3 py-2"
                    >
                      {atsAnalysis.ats_compatibility} Compatibility
                    </Badge>
                  </div>

                  {/* Main Scores Row */}
                  <Row className="mb-4 align-items-center">
                    <Col md={3} className="text-center border-end">
                      <div className="position-relative d-inline-block">
                        <div style={{ width: '130px', height: '130px' }} className="mx-auto position-relative">
                          <div className={`d-flex flex-column align-items-center justify-content-center h-100 w-100 rounded-circle border border-5 shadow-lg bg-white ${atsAnalysis.overall_score >= 80 ? 'border-success' : atsAnalysis.overall_score >= 60 ? 'border-warning' : 'border-danger'}`}>
                            <h2 className={`mb-0 fw-bold ${atsAnalysis.overall_score >= 80 ? 'text-success' : atsAnalysis.overall_score >= 60 ? 'text-warning' : 'text-danger'}`}>{atsAnalysis.overall_score}%</h2>
                            <small className="text-muted fw-bold" style={{ fontSize: '10px' }}>OVERALL</small>
                          </div>
                        </div>
                      </div>
                    </Col>
                    <Col md={3} className="text-center border-end">
                      <div className="position-relative d-inline-block">
                        <div style={{ width: '100px', height: '100px' }} className="mx-auto position-relative">
                          <div className={`d-flex flex-column align-items-center justify-content-center h-100 w-100 rounded-circle border border-4 shadow-sm bg-light ${(atsAnalysis.pass_probability || 0) >= 70 ? 'border-success' : (atsAnalysis.pass_probability || 0) >= 50 ? 'border-warning' : 'border-danger'}`}>
                            <h3 className={`mb-0 fw-bold ${(atsAnalysis.pass_probability || 0) >= 70 ? 'text-success' : (atsAnalysis.pass_probability || 0) >= 50 ? 'text-warning' : 'text-danger'}`}>{atsAnalysis.pass_probability || 0}%</h3>
                            <small className="text-muted" style={{ fontSize: '9px' }}>PASS PROB.</small>
                          </div>
                        </div>
                      </div>
                    </Col>
                    <Col md={6} className="ps-4">
                      <div className="mb-3">
                        <div className="d-flex justify-content-between mb-1">
                          <span className="small fw-bold text-uppercase opacity-75">Industry Keywords</span>
                          <span className="small fw-bold">{atsAnalysis.feedback.keywords.score}%</span>
                        </div>
                        <ProgressBar now={atsAnalysis.feedback.keywords.score} variant="primary" style={{ height: '8px' }} className="rounded-pill shadow-sm" />
                      </div>
                      <div className="mb-3">
                        <div className="d-flex justify-content-between mb-1">
                          <span className="small fw-bold text-uppercase opacity-75">ATS Formatting</span>
                          <span className="small fw-bold">{atsAnalysis.feedback.formatting.score}%</span>
                        </div>
                        <ProgressBar now={atsAnalysis.feedback.formatting.score} variant="info" style={{ height: '8px' }} className="rounded-pill shadow-sm" />
                      </div>
                      <div className="mb-0">
                        <div className="d-flex justify-content-between mb-1">
                          <span className="small fw-bold text-uppercase opacity-75">Content Quality</span>
                          <span className="small fw-bold">{(atsAnalysis.feedback.content_quality || atsAnalysis.feedback.content)?.score || 0}%</span>
                        </div>
                        <ProgressBar now={(atsAnalysis.feedback.content_quality || atsAnalysis.feedback.content)?.score || 0} variant="success" style={{ height: '8px' }} className="rounded-pill shadow-sm" />
                      </div>
                    </Col>
                  </Row>

                  {/* Section Scores Breakdown */}
                  {atsAnalysis.feedback.section_scores && (
                    <div className="mb-4 bg-light p-3 rounded-4 border">
                      <h6 className="fw-bold small text-uppercase text-muted mb-3 ls-1">Section Analysis</h6>
                      <div className="d-flex justify-content-between gap-2 overflow-auto pb-1">
                        {Object.entries(atsAnalysis.feedback.section_scores).map(([name, score]: [string, any]) => (
                          <div key={name} className="text-center flex-grow-1 px-2 border-end last-child-border-0">
                            <div className={`fw-bold h6 mb-1 ${score >= 80 ? 'text-success' : score >= 60 ? 'text-warning' : 'text-danger'}`}>{score}%</div>
                            <div className="text-muted text-uppercase" style={{ fontSize: '9px', fontWeight: '800' }}>{name}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Google XYZ Formula Check */}
                  {atsAnalysis.feedback.content_quality?.xyz_formula_check && (
                    <div className="alert border-0 bg-primary bg-opacity-10 mb-4 p-3 rounded-4">
                      <div className="d-flex">
                        <FaRobot className="text-primary me-3 mt-1" size={24} />
                        <div>
                          <strong className="d-block mb-1 text-primary small text-uppercase">Google X-Y-Z Impact Analysis</strong>
                          <p className="small text-dark mb-0 italic">"{atsAnalysis.feedback.content_quality.xyz_formula_check}"</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Competitive Analysis */}
                  {atsAnalysis.competitive_analysis && (
                    <div className="alert border-0 shadow-sm bg-white p-4 rounded-4 mb-4 border-start border-primary border-5">
                      <div className="d-flex align-items-start">
                        <FaChartLine className="text-primary me-3 mt-1" size={24} />
                        <div>
                          <h6 className="fw-bold mb-1">Market Position</h6>
                          <div className="text-dark small lh-base">{atsAnalysis.competitive_analysis}</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Priority Fixes */}
                  <div className="bg-dark text-white p-4 rounded-4 shadow mb-4">
                    <h6 className="fw-bold mb-3 d-flex align-items-center text-warning">
                      <FaExclamationTriangle className="me-2" />
                      Critical Action Plan
                    </h6>
                    <ul className="list-unstyled mb-0">
                      {(atsAnalysis.priority_fixes || atsAnalysis.improvement_plan || []).map((plan: string, i: number) => (
                        <li key={i} className="d-flex align-items-start mb-3 border-bottom border-secondary border-opacity-25 pb-2 last-child-border-0">
                          <span className="badge bg-warning text-dark rounded-circle me-3 mt-1" style={{ width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                          <span className="small opacity-90">{plan}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Keywords Grid Case */}
                  <Row className="g-4 mb-4">
                    <Col md={6}>
                      <Card className="h-100 border-0 bg-success bg-opacity-10 rounded-4">
                        <Card.Body>
                          <h6 className="fw-bold text-success mb-3 small text-uppercase d-flex align-items-center">
                            <FaCheckCircle className="me-2" /> Top Matches
                          </h6>
                          <div className="flex-wrap gap-2 d-flex">
                            {(atsAnalysis.feedback.keywords.found || []).slice(0, 12).map((s: string, i: number) => (
                              <Badge key={i} bg="white" text="success" className="shadow-sm border-0 px-3 py-2 rounded-pill fw-normal">{s}</Badge>
                            ))}
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                    <Col md={6}>
                      <Card className="h-100 border-0 bg-danger bg-opacity-10 rounded-4">
                        <Card.Body>
                          <h6 className="fw-bold text-danger mb-3 small text-uppercase d-flex align-items-center">
                            <FaTimesCircle className="me-2" /> Critical Gaps
                          </h6>
                          <div className="flex-wrap gap-2 d-flex">
                            {(atsAnalysis.feedback.keywords.missing || []).slice(0, 12).map((m: string, i: number) => (
                              <Badge key={i} bg="white" text="danger" className="shadow-sm border-0 px-3 py-2 rounded-pill fw-normal">{m}</Badge>
                            ))}
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>

                  {/* Formatting & Contact Breakdown */}
                  <Row className="g-4 mb-4">
                    {atsAnalysis.feedback.contact_info && (
                      <Col md={6}>
                        <div className="bg-light p-4 rounded-4 border h-100">
                          <h6 className="fw-bold mb-3 small text-uppercase text-muted">Integrity Metrics</h6>
                          <div className="d-flex justify-content-between mb-2">
                            <span className="small">Contact Transparency</span>
                            <span className="badge bg-white text-dark shadow-sm border">{atsAnalysis.feedback.contact_info.score}%</span>
                          </div>
                          <div className="d-flex gap-2 flex-wrap mt-3">
                            {['Email', 'Phone', 'LinkedIn', 'Github'].map(info => (
                              <Badge key={info} bg={atsAnalysis.feedback.contact_info[`has_${info.toLowerCase()}`] ? 'success' : 'light'} text={atsAnalysis.feedback.contact_info[`has_${info.toLowerCase()}`] ? 'white' : 'muted'} className="rounded-pill px-3">
                                {info}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </Col>
                    )}
                    {atsAnalysis.feedback.personal_branding && (
                      <Col md={6}>
                        <div className="bg-light p-4 rounded-4 border h-100">
                          <h6 className="fw-bold mb-3 small text-uppercase text-muted">Branding Quality</h6>
                          <div className="mb-3">
                            <small className="d-block text-muted mb-1">Executive Summary:</small>
                            <span className={`badge ${atsAnalysis.feedback.personal_branding.summary_quality === 'Excellent' ? 'bg-success' : 'bg-warning'} px-3 rounded-pill`}>
                              {atsAnalysis.feedback.personal_branding.summary_quality}
                            </span>
                          </div>
                          <div className="small text-muted italic">
                            "{atsAnalysis.feedback.personal_branding.tips?.[0] || 'Keep optimizing your brand.'}"
                          </div>
                        </div>
                      </Col>
                    )}
                  </Row>

                  {/* Formatting Issues */}
                  {atsAnalysis.feedback.formatting.issues && atsAnalysis.feedback.formatting.issues.length > 0 && (
                    <div className="alert alert-danger py-2 px-3 small border-0 rounded-lg">
                      <strong>⚠️ Formatting Issues:</strong>
                      <ul className="mb-0 mt-2 ps-3">
                        {atsAnalysis.feedback.formatting.issues.map((issue: string, i: number) => (
                          <li key={i}>{issue}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </Card.Body>
              </Card>
            )}

            {atsError && <Alert variant="danger" className="mb-4 rounded-pill px-4">{atsError}</Alert>}

            {/* Current Skills Section */}
            <Card className="border-0 shadow-sm rounded-lg overflow-hidden mb-4">
              <Card.Header className="bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
                <h5 className="mb-0 fw-bold">Extracted Skills</h5>
                <Button
                  variant="outline-primary"
                  size="sm"
                  className="rounded-pill px-3"
                  onClick={() => router.push('/skills')}
                >
                  Edit Skills
                </Button>
              </Card.Header>
              <Card.Body className="p-4">
                {userData.current_skills.length > 0 ? (
                  <div className="skills-summary">
                    {Array.from(new Set(userData.current_skills.map(s => s.category || 'General'))).sort().map(category => (
                      <div key={category} className="mb-4 last-child-mb-0">
                        <h6 className="text-muted small fw-bold text-uppercase mb-3" style={{ letterSpacing: '0.05em' }}>
                          {category}
                        </h6>
                        <div className="d-flex flex-wrap gap-2">
                          {userData.current_skills
                            .filter(s => (s.category || 'General') === category)
                            .map((skill, index) => (
                              <Badge
                                key={index}
                                className="px-3 py-2 rounded-pill shadow-sm border-0"
                                bg={
                                  skill.proficiency === 'Expert' ? 'success' :
                                    skill.proficiency === 'Advanced' ? 'primary' :
                                      skill.proficiency === 'Intermediate' ? 'info' :
                                        'secondary'
                                }
                              >
                                {skill.name || skill.skill_id}
                              </Badge>
                            ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-5 bg-light rounded-lg">
                    <p className="text-muted mb-0">
                      No skills extracted yet. Upload your resume to see them here.
                    </p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
}
