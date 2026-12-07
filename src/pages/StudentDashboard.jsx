
import React, { useState, useEffect } from 'react';
import '../Dashboard.css';

import FileUpload from '../components/FileUpload';
import MaterialCard from '../components/MaterialCard';
import StudentHeroIllustration from '../components/StudentHeroIllustration';

import {
  getSharedMaterials,
  getStudentMaterials,
  uploadMaterial
} from '../services/materialService';

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState('shared');
  const [search, setSearch] = useState('');
  const [fileTypeFilter, setFileTypeFilter] = useState('all');

  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploadError, setUploadError] = useState('');

  const [sharedMaterials, setSharedMaterials] = useState([]);
  const [myMaterials, setMyMaterials] = useState([]);

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadMaterials = async () => {
      try {
        const [sharedResponse, studentResponse] = await Promise.all([
          getSharedMaterials(),
          getStudentMaterials()
        ]);

        setSharedMaterials(sharedResponse.items || []);
        setMyMaterials(studentResponse.items || []);
      } catch (error) {
        setUploadError(error.message || 'Unable to load materials.');
      } finally {
        setIsLoading(false);
      }
    };

    loadMaterials();
  }, []);

  const handleUpload = async (file) => {
    if (isUploading) return;

    setIsUploading(true);
    setUploadMessage('');
    setUploadError('');

    try {
      const response = await uploadMaterial(file, 'student');

      if (response.item) {
        setMyMaterials((previous) => [response.item, ...previous]);
      }

      setActiveTab('mine');
      setUploadMessage('Upload complete! Your file was added successfully.');
    } catch (error) {
      setUploadError(error.message || 'Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSharedTab = async () => {
    setActiveTab('shared');
    setSearch('');
    setFileTypeFilter('all');
    setUploadError('');

    try {
      const response = await getSharedMaterials();
      setSharedMaterials(response.items || []);
    } catch (error) {
      setUploadError(error.message || 'Unable to load shared materials.');
    }
  };

  const handleMyUploadsTab = async () => {
    setActiveTab('mine');
    setSearch('');
    setFileTypeFilter('all');
    setUploadError('');

    try {
      const response = await getStudentMaterials();
      setMyMaterials(response.items || []);
    } catch (error) {
      setUploadError(error.message || 'Unable to load your uploads.');
    }
  };

  const displayedMaterials =
    activeTab === 'shared' ? sharedMaterials : myMaterials;

  const filteredMaterials = displayedMaterials.filter((material) => {
    const matchesSearch =
      `${material.title || ''} ${material.fileName || ''}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesType =
      fileTypeFilter === 'all' ||
      material.fileType === fileTypeFilter;

    return matchesSearch && matchesType;
  });

  const privateCount = myMaterials.filter(
    (material) => material.visibility === 'private'
  ).length;

  if (isLoading) {
    return (
      <div className="dashboard">
        <p className="dashboard-loading" role="status">
          Loading your learning materials...
        </p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Welcome banner */}
      <section className="dashboard-hero student-hero">
        <div className="hero-content">
          <span className="hero-eyebrow">STUDENT LEARNING PORTAL</span>
          <h1>Ready to learn something new?</h1>
          <p>
            Explore study resources shared by your teachers,
            keep your own files organized and make learning
            easier every day.
          </p>
          <a href="#student-materials" className="hero-link">
            Explore materials <span aria-hidden="true">→</span>
          </a>
        </div>

        <div className="hero-image">
          <StudentHeroIllustration />
        </div>
      </section>

      {/* Statistics */}
      <section className="dashboard-stats student-stats" aria-label="Learning statistics">
        <div className="stat-card stat-purple">
          <span className="stat-icon" aria-hidden="true">📚</span>
          <div>
            <h3>Shared Materials</h3>
            <p>{sharedMaterials.length}</p>
          </div>
        </div>

        <div className="stat-card stat-teal">
          <span className="stat-icon" aria-hidden="true">📁</span>
          <div>
            <h3>My Uploads</h3>
            <p>{myMaterials.length}</p>
          </div>
        </div>

        <div className="stat-card stat-orange">
          <span className="stat-icon" aria-hidden="true">🔒</span>
          <div>
            <h3>Private Uploads</h3>
            <p>{privateCount}</p>
          </div>
        </div>
      </section>

      {/* Centered upload section */}
      <section
        className="dashboard-upload-section"
        id="student-upload"
      >
        <div className="section-heading centered-heading">
          <span className="section-eyebrow">KEEP YOUR WORK ORGANIZED</span>
          <h2>Upload Your File</h2>
          <p>
            Add your notes, assignments and personal study resources.
          </p>
        </div>

        <div className="upload-panel">
          <FileUpload
            onUpload={handleUpload}
            defaultTitle="Upload Your File"
            defaultVisibility="private"
            isUploading={isUploading}
          />
          <p className="upload-private-note">
            🔒 Your uploaded files are private by default.
          </p>
        </div>

        {uploadMessage && (
          <p className="dashboard-message success-message" role="status" aria-live="polite">
            ✓ {uploadMessage}
          </p>
        )}

        {uploadError && (
          <p className="dashboard-message error-message" role="alert">
            {uploadError}
          </p>
        )}
      </section>

      {/* Learning materials */}
      <section className="dashboard-library" id="student-materials">
        <div className="library-heading">
          <div className="section-heading">
            <span className="section-eyebrow">YOUR LEARNING SPACE</span>
            <h2>Learning Materials</h2>
            <p>Find the resources you need for your studies.</p>
          </div>
        </div>

        <div className="student-tabs" role="group" aria-label="Material categories">
          <button
            type="button"
            className={activeTab === 'shared' ? 'active-tab' : ''}
            onClick={handleSharedTab}
            aria-pressed={activeTab === 'shared'}
          >
            Shared With Me
            <span>{sharedMaterials.length}</span>
          </button>

          <button
            type="button"
            className={activeTab === 'mine' ? 'active-tab' : ''}
            onClick={handleMyUploadsTab}
            aria-pressed={activeTab === 'mine'}
          >
            My Uploads
            <span>{myMaterials.length}</span>
          </button>
        </div>

        <div className="material-toolbar">
          <div className="toolbar-field search-field">
            <label htmlFor="student-material-search">
              Search materials
            </label>
            <input
              id="student-material-search"
              type="text"
              placeholder="Search by title or filename..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="toolbar-field filter-field">
            <label htmlFor="file-type-filter">File type</label>
            <select
              id="file-type-filter"
              value={fileTypeFilter}
              onChange={(event) => setFileTypeFilter(event.target.value)}
            >
              <option value="all">All Files</option>
              <option value="pdf">PDF</option>
              <option value="text">Text</option>
              <option value="image">Images</option>
              <option value="audio">Audio</option>
              <option value="video">Video</option>
            </select>
          </div>
        </div>

        <p className="results-count">
          Showing {filteredMaterials.length} of {displayedMaterials.length} materials
        </p>

        <div className="materials-list">
          {filteredMaterials.length > 0 ? (
            filteredMaterials.map((material) => (
              <MaterialCard
                key={material.id}
                material={material}
              />
            ))
          ) : (
            <div className="empty-materials">
              <span aria-hidden="true">📖</span>
              <h3>No materials found</h3>
              <p>
                {search || fileTypeFilter !== 'all'
                  ? 'Try changing your search or file type filter.'
                  : activeTab === 'shared'
                    ? 'No shared materials are available yet.'
                    : 'You have not uploaded any materials yet.'}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
