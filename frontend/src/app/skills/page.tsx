'use client';

import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Badge, Spinner, Form, Modal } from 'react-bootstrap';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { FaPlus, FaTrash, FaEdit } from 'react-icons/fa';
import Header from '@/components/Header';
import ResumeUpload from '@/components/ResumeUpload';
import { userAPI, skillsAPI } from '@/lib/api';
import { Skill } from '@/lib/types';

export default function SkillsPage() {
  const { user, userData, loading, token, refreshUserData } = useAuth();
  const router = useRouter();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [customSkillName, setCustomSkillName] = useState('');
  const [customSkillCategory, setCustomSkillCategory] = useState('General');
  const [proficiency, setProficiency] = useState('Beginner');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const data = await skillsAPI.getAllSkills();
      setSkills(data);
    } catch (error) {
      console.error('Error fetching skills:', error);
    }
  };

  const handleAddSkill = async () => {
    try {
      if (selectedSkill === 'custom') {
        if (!customSkillName.trim()) {
          alert('Please enter a skill name');
          return;
        }
        await userAPI.addSkill(userData!._id, {
          skill_id: 'custom',
          name: customSkillName,
          category: customSkillCategory,
          proficiency,
        }, token || '');
      } else {
        await userAPI.addSkill(userData!._id, {
          skill_id: selectedSkill,
          proficiency,
        }, token || '');
      }

      await refreshUserData();
      await fetchSkills(); // Refresh global list too in case a new skill was created
      setShowAddModal(false);
      setSelectedSkill('');
      setCustomSkillName('');
      setCustomSkillCategory('General');
      setProficiency('Beginner');
    } catch (error) {
      console.error('Error adding skill:', error);
    }
  };

  const handleDeleteSkill = async (skillId: string) => {
    try {
      await userAPI.deleteSkill(userData!._id, skillId, token || '');
      await refreshUserData();
    } catch (error) {
      console.error('Error deleting skill:', error);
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
        <Row className="mb-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center">
              <h2>Your Skills</h2>
              <div>
                <ResumeUpload
                  compact
                  onSuccess={async () => {
                    await refreshUserData();
                    await fetchSkills();
                  }}
                />
              </div>
              <div className="ms-2">
                <Button
                  variant="outline-primary"
                  className="me-2"
                  onClick={() => router.push('/skills/gap-analysis')}
                >
                  Analyze Gap
                </Button>
                <Button variant="primary" onClick={() => setShowAddModal(true)}>
                  <FaPlus className="me-2" />
                  Add Skill
                </Button>
              </div>
            </div>
          </Col>
        </Row>

        <Row className="g-4">
          <Col>
            {userData.current_skills.length > 0 ? (
              <div className="skills-tabs-container">
                <div className="d-flex flex-wrap gap-2 mb-4 p-3 bg-white border rounded shadow-sm">
                  <Button
                    variant={selectedCategory === 'All' ? 'primary' : 'light'}
                    onClick={() => setSelectedCategory('All')}
                    className={`rounded-pill px-4 fw-medium ${selectedCategory === 'All' ? 'shadow' : 'text-muted'}`}
                  >
                    All Skills
                  </Button>
                  {Array.from(new Set(userData.current_skills.map(us => {
                    if (us.category) return us.category;
                    const skill = skills.find(s => s._id === us.skill_id);
                    return skill?.category || 'General';
                  }))).sort().map(category => (
                    <Button
                      key={category}
                      variant={selectedCategory === category ? 'primary' : 'light'}
                      onClick={() => setSelectedCategory(category)}
                      className={`rounded-pill px-4 fw-medium ${selectedCategory === category ? 'shadow' : 'text-muted'}`}
                    >
                      {category}
                    </Button>
                  ))}
                </div>

                <Row className="g-4">
                  {userData.current_skills
                    .filter(us => {
                      if (selectedCategory === 'All') return true;
                      const cat = us.category || skills.find(s => s._id === us.skill_id)?.category || 'General';
                      return cat === selectedCategory;
                    })
                    .map((userSkill, index) => {
                      const skill = skills.find(s => s._id === userSkill.skill_id);
                      return (
                        <Col md={6} lg={4} key={index}>
                          <Card className="h-100 border-0 shadow-sm hover-lift">
                            <Card.Body>
                              <div className="d-flex justify-content-between align-items-start mb-3">
                                <div>
                                  <h5 className="mb-1 fw-bold">{userSkill.name || skill?.name || userSkill.skill_id}</h5>
                                  <div className="d-flex gap-2">
                                    <Badge className="rounded-pill" bg={
                                      userSkill.proficiency === 'Expert' ? 'success' :
                                        userSkill.proficiency === 'Advanced' ? 'primary' :
                                          userSkill.proficiency === 'Intermediate' ? 'info' :
                                            'secondary'
                                    }>
                                      {userSkill.proficiency}
                                    </Badge>
                                    <Badge className="rounded-pill bg-light text-dark border">
                                      {userSkill.category || skill?.category || 'General'}
                                    </Badge>
                                  </div>
                                </div>
                                <Button
                                  variant="link"
                                  className="text-danger p-0 border-0"
                                  onClick={() => handleDeleteSkill(userSkill.skill_id)}
                                >
                                  <FaTrash />
                                </Button>
                              </div>
                              {skill && (
                                <>
                                  <p className="text-muted small mb-2 d-flex align-items-center">
                                    <span className="me-2 px-2 py-1 bg-light rounded text-primary fw-bold" style={{ fontSize: '0.7rem' }}>
                                      {skill.category}
                                    </span>
                                  </p>
                                  <p className="small mb-0 text-secondary">{skill.description}</p>
                                </>
                              )}
                            </Card.Body>
                          </Card>
                        </Col>
                      );
                    })}
                </Row>
              </div>
            ) : (
              <Card className="text-center p-5 border-0 shadow-sm bg-light">
                <Card.Body>
                  <div className="mb-4">
                    <div className="bg-white p-4 rounded-circle shadow-sm d-inline-block">
                      <FaPlus size={40} className="text-primary" />
                    </div>
                  </div>
                  <h4>No skills added yet</h4>
                  <p className="text-muted mb-4">
                    Upload your resume or add skills manually to get started with your personalized roadmap
                  </p>
                  <div className="mx-auto mb-4" style={{ maxWidth: '400px' }}>
                    <ResumeUpload onSuccess={refreshUserData} />
                  </div>
                  <div className="d-flex gap-3 justify-content-center">
                    <Button variant="primary" className="px-4" onClick={() => setShowAddModal(true)}>
                      Add Skill Manually
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            )}
          </Col>
        </Row>

        {/* Add Skill Modal */}
        <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Add Skill</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Select Skill</Form.Label>
                <Form.Select
                  value={selectedSkill}
                  onChange={(e) => setSelectedSkill(e.target.value)}
                >
                  <option value="">Choose a skill...</option>
                  <option value="custom" className="fw-bold text-primary">+ Add New Custom Skill</option>
                  <optgroup label="Available Skills">
                    {skills
                      .filter(s => !userData?.current_skills?.find(us => us.skill_id === s._id))
                      .sort((a, b) => a.name.localeCompare(b.name))
                      .map((skill) => (
                        <option key={skill._id} value={skill._id}>
                          {skill.name} ({skill.category})
                        </option>
                      ))
                    }
                  </optgroup>
                </Form.Select>
              </Form.Group>

              {selectedSkill === 'custom' && (
                <>
                  <Form.Group className="mb-3">
                    <Form.Label>Skill Name</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="e.g. Next.js, Rust, Adobe XD"
                      value={customSkillName}
                      onChange={(e) => setCustomSkillName(e.target.value)}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Category</Form.Label>
                    <Form.Select
                      value={customSkillCategory}
                      onChange={(e) => setCustomSkillCategory(e.target.value)}
                    >
                      <option value="Frontend">Frontend</option>
                      <option value="Backend">Backend</option>
                      <option value="DevOps">DevOps</option>
                      <option value="Data Science">Data Science</option>
                      <option value="Cloud">Cloud</option>
                      <option value="Mobile">Mobile</option>
                      <option value="Design">Design</option>
                      <option value="Security">Security</option>
                      <option value="Soft Skills">Soft Skills</option>
                      <option value="General">General</option>
                    </Form.Select>
                  </Form.Group>
                </>
              )}

              <Form.Group className="mb-3">
                <Form.Label>Proficiency Level</Form.Label>
                <Form.Select
                  value={proficiency}
                  onChange={(e) => setProficiency(e.target.value)}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Expert">Expert</option>
                </Form.Select>
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleAddSkill}
              disabled={!selectedSkill}
            >
              Add Skill
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </>
  );
}
