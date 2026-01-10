'use client';

import { useState, useRef } from 'react';
import { Button, Spinner, Alert, ProgressBar } from 'react-bootstrap';
import { FaUpload, FaCheckCircle, FaFileAlt } from 'react-icons/fa';
import { userAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

interface ResumeUploadProps {
    onSuccess?: () => void;
    compact?: boolean;
    customLabel?: string;
    variant?: string;
}

export default function ResumeUpload({ onSuccess, compact = false, customLabel, variant = "primary" }: ResumeUploadProps) {
    const { userData, token, refreshUserData } = useAuth();
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !userData || !token) return;

        // Validate file type
        const allowedTypes = ['.pdf', '.doc', '.docx'];
        const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
        if (!allowedTypes.includes(fileExt)) {
            setError('Please upload a PDF or Word document (.pdf, .doc, .docx)');
            return;
        }

        // Validate size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            setError('File size must be less than 5MB');
            return;
        }

        try {
            setUploading(true);
            setError('');
            setSuccess(false);

            const formData = new FormData();
            formData.append('file', file);

            await userAPI.uploadResume(userData._id, formData, token);

            // Refresh user data to show new skills
            await refreshUserData();

            setSuccess(true);
            if (onSuccess) {
                onSuccess();
            }
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to upload resume. Please try again.');
            console.error('Upload error:', err);
        } finally {
            setUploading(false);
            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    if (compact) {
        return (
            <div className="resume-upload-compact">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept=".pdf,.doc,.docx"
                    className="d-none"
                />
                <Button
                    variant={variant}
                    size="sm"
                    onClick={triggerFileInput}
                    disabled={uploading}
                    className="d-flex align-items-center rounded-pill px-3"
                >
                    {uploading ? (
                        <Spinner animation="border" size="sm" className="me-2" />
                    ) : success ? (
                        <FaCheckCircle className="me-2" />
                    ) : (
                        <FaUpload className="me-2" />
                    )}
                    {uploading ? 'Processing...' : success ? 'Uploaded' : (customLabel || 'Quick Upload')}
                </Button>
                {error && <small className="text-danger d-block mt-1">{error}</small>}
            </div>
        );
    }

    return (
        <div className="resume-upload-container p-4 border rounded text-center bg-light">
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".pdf,.doc,.docx"
                className="d-none"
            />

            {success ? (
                <div className="py-3">
                    <FaCheckCircle size={48} className="text-success mb-3" />
                    <h5 className="text-success">Resume Processed Successfully!</h5>
                    <p className="text-muted small">Your skills have been extracted and added to your profile.</p>
                    <Button variant="outline-primary" onClick={() => setSuccess(false)}>
                        Upload Another
                    </Button>
                </div>
            ) : (
                <>
                    <div className="mb-3">
                        <div className="upload-icon-circle bg-white shadow-sm mx-auto mb-3 d-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px', borderRadius: '50%' }}>
                            <FaFileAlt size={36} className="text-primary" />
                        </div>
                        <h5>{uploading ? 'Analyzing Your Resume...' : 'Analyze Your Resume'}</h5>
                        <p className="text-muted small px-4">
                            Upload your resume and our AI will automatically extract your skills and experience to build your profile.
                        </p>
                    </div>

                    {error && <Alert variant="danger" className="py-2 small">{error}</Alert>}

                    {uploading ? (
                        <div className="px-4">
                            <ProgressBar animated now={100} className="mb-2" style={{ height: '10px' }} />
                            <p className="text-primary small mb-0">Extraction in progress, please wait...</p>
                        </div>
                    ) : (
                        <Button
                            variant="primary"
                            onClick={triggerFileInput}
                            className="px-4 py-2"
                        >
                            <FaUpload className="me-2" />
                            Select Resume File
                        </Button>
                    )}

                    <div className="mt-3">
                        <small className="text-muted">Supported formats: PDF, DOC, DOCX (Max 5MB)</small>
                    </div>
                </>
            )}
        </div>
    );
}
