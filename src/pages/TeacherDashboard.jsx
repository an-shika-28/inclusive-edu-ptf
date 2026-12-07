
import React, { useState, useEffect } from 'react';
import '../Dashboard.css';

import FileUpload from '../components/FileUpload';
import MaterialCard from '../components/MaterialCard';

import {
  getTeacherMaterials,
  uploadMaterial,
  updateMaterialVisibility,
  deleteMaterial
} from '../services/materialService';

export default function TeacherDashboard() {
  const [materials, setMaterials] = useState([]);
  const [search, setSearch] = useState('');
  const [fileTypeFilter, setFileTypeFilter] = useState('all');

  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [uploadMessage, setUploadMessage] = useState('');
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    const loadMaterials = async () => {
      try {
        const response = await getTeacherMaterials();
        setMaterials(response.items || []);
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
      const response = await uploadMaterial(file, 'teacher');

      if (response.item) {
        setMaterials((previous) => [response.item, ...previous]);
      }

      setUploadMessage('Upload complete! Your material was added successfully.');
    } catch (error) {
      setUploadError(error.message || 'Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleShare = async (material) => {
    setUploadMessage('');
    setUploadError('');

    const newVisibility =
      material.visibility === 'shared' ? 'private' : 'shared';

    try {
      const response = await updateMaterialVisibility(
        material.id,
        newVisibility
      );

      if (response.item) {
        setMaterials((previous) =>
          previous.map((item) =>
            item.id === material.id ? response.item : item
          )
        );
      }

      setUploadMessage(
        newVisibility === 'shared'
          ? 'Material shared with students.'
          : 'Material is now private.'
      );
    } catch (error) {
      setUploadError(
        error.message || 'Unable to update material visibility.'
      );
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this material?'
    );

    if (!confirmed) return;

    setUploadMessage('');
    setUploadError('');

    try {
      await deleteMaterial(id);

      setMaterials((previous) =>
        previous.filter((material) => material.id !== id)
      );

      setUploadMessage('Material deleted successfully.');
    } catch (error) {
      setUploadError(error.message || 'Unable to delete material.');
    }
  };

  const filteredMaterials = materials.filter((material) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (material.title || '').toLowerCase().includes(searchText) ||
      (material.fileName || '').toLowerCase().includes(searchText);

    const matchesType =
      fileTypeFilter === 'all' ||
      material.fileType === fileTypeFilter;

    return matchesSearch && matchesType;
  });

  const sharedCount = materials.filter(
    (material) => material.visibility === 'shared'
  ).length;

  const privateCount = materials.filter(
    (material) => material.visibility === 'private'
  ).length;

  const processingCount = materials.filter(
    (material) => material.status === 'processing'
  ).length;

  if (isLoading) {
    return (
      <div className="dashboard">
        <p className="dashboard-loading" role="status">
          Loading your materials...
        </p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Welcome banner */}
      <section className="dashboard-hero teacher-hero">
        <div className="hero-content">
          <span className="hero-eyebrow">TEACHER PORTAL</span>
          <h1>Welcome back, Teacher!</h1>
          <p>
            Your classroom resources, all in one place.
            Upload study materials, organize your resources
            and share knowledge with your students.
          </p>
          <a href="#teacher-upload" className="hero-link">
            Upload a material <span aria-hidden="true">→</span>
          </a>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=85"
            alt="Teacher helping students in a classroom"
          />
        </div>
      </section>

      {/* Statistics */}
      <section className="dashboard-stats" aria-label="Material statistics">
        <div className="stat-card stat-purple">
          <span className="stat-icon" aria-hidden="true">📚</span>
          <div>
            <h3>Total Materials</h3>
            <p>{materials.length}</p>
          </div>
        </div>

        <div className="stat-card stat-teal">
          <span className="stat-icon" aria-hidden="true">🌐</span>
          <div>
            <h3>Shared Materials</h3>
            <p>{sharedCount}</p>
          </div>
        </div>

        <div className="stat-card stat-orange">
          <span className="stat-icon" aria-hidden="true">🔒</span>
          <div>
            <h3>Private Materials</h3>
            <p>{privateCount}</p>
          </div>
        </div>

        <div className="stat-card stat-blue">
          <span className="stat-icon" aria-hidden="true">⏳</span>
          <div>
            <h3>Processing</h3>
            <p>{processingCount}</p>
          </div>
        </div>
      </section>

      {/* Centered upload section */}
      <section
        className="dashboard-upload-section"
        id="teacher-upload"
      >
        <div className="section-heading centered-heading">
          <span className="section-eyebrow">ADD NEW RESOURCES</span>
          <h2>Upload Study Material</h2>
          <p>
            Share notes, assignments and learning resources
            with your students.
          </p>
        </div>

        <div className="upload-panel">
          <FileUpload
            onUpload={handleUpload}
            defaultTitle="Upload Study Material"
            defaultVisibility="private"
            isUploading={isUploading}
          />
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

      {/* Materials library */}
      <section className="dashboard-library">
        <div className="library-heading">
          <div className="section-heading">
            <span className="section-eyebrow">YOUR RESOURCE LIBRARY</span>
            <h2>My Study Materials</h2>
            <p>Manage and organize all your uploaded resources.</p>
          </div>

          <span className="material-count">
            {materials.length} {materials.length === 1 ? 'file' : 'files'}
          </span>
        </div>

        <div className="material-toolbar">
          <div className="toolbar-field search-field">
            <label htmlFor="material-search">Search materials</label>
            <input
              id="material-search"
              type="text"
              placeholder="Search by title or filename..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="toolbar-field filter-field">
            <label htmlFor="teacher-file-type">File type</label>
            <select
              id="teacher-file-type"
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

        <div className="materials-list">
          {filteredMaterials.length > 0 ? (
            filteredMaterials.map((material) => (
              <article className="teacher-material-item" key={material.id}>
                <MaterialCard material={material} />

                <div className="teacher-material-actions">
                  <div className="material-status-row">
                    <span className={`visibility-badge ${material.visibility}`}>
                      {material.visibility === 'shared' ? '🌐 Shared' : '🔒 Private'}
                    </span>
                    <span className="status-text">
                      Status: {material.status}
                    </span>
                  </div>

                  <div className="teacher-action-buttons">
                    <button
                      type="button"
                      className="share-material-button"
                      aria-pressed={material.visibility === 'shared'}
                      aria-label={
                        material.visibility === 'shared'
                          ? `Unshare ${material.title}`
                          : `Share ${material.title} with students`
                      }
                      onClick={() => handleShare(material)}
                    >
                      {material.visibility === 'shared'
                        ? 'Unshare'
                        : 'Share with Students'}
                    </button>

                    <button
                      type="button"
                      className="delete-material-button"
                      aria-label={`Delete ${material.title}`}
                      onClick={() => handleDelete(material.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="empty-materials">
              <span aria-hidden="true">📂</span>
              <h3>No materials found</h3>
              <p>
                {search || fileTypeFilter !== 'all'
                  ? 'Try changing your search or file type filter.'
                  : 'Upload your first study material to get started.'}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
