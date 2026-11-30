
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

  // Load teacher materials
  useEffect(() => {
    const loadMaterials = async () => {
      try {
        const response = await getTeacherMaterials();
        setMaterials(response.items || []);
      } catch (error) {
        setUploadError(
          error.message || 'Unable to load materials.'
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadMaterials();
  }, []);

  // Upload material
  const handleUpload = async (file) => {
    if (isUploading) return;

    setIsUploading(true);
    setUploadMessage('');
    setUploadError('');

    try {
      const response = await uploadMaterial(file, 'teacher');

      if (response.item) {
        setMaterials((previous) => [
          response.item,
          ...previous
        ]);
      }

      setUploadMessage(
        'Upload complete! Your material was added successfully.'
      );
    } catch (error) {
      setUploadError(
        error.message || 'Upload failed. Please try again.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  // Share or unshare material
  const handleShare = async (material) => {
    setUploadMessage('');
    setUploadError('');

    const newVisibility =
      material.visibility === 'shared'
        ? 'private'
        : 'shared';

    try {
      const response = await updateMaterialVisibility(
        material.id,
        newVisibility
      );

      if (response.item) {
        setMaterials((previous) =>
          previous.map((item) =>
            item.id === material.id
              ? response.item
              : item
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

  // Delete material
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

      setUploadMessage(
        'Material deleted successfully.'
      );
    } catch (error) {
      setUploadError(
        error.message || 'Unable to delete material.'
      );
    }
  };

  // Search and filter
  const filteredMaterials = materials.filter((material) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (material.title || '')
        .toLowerCase()
        .includes(searchText) ||
      (material.fileName || '')
        .toLowerCase()
        .includes(searchText);

    const matchesType =
      fileTypeFilter === 'all' ||
      material.fileType === fileTypeFilter;

    return matchesSearch && matchesType;
  });

  // Loading state
  if (isLoading) {
    return (
      <div className="dashboard">
        <h1>Teacher Dashboard</h1>
        <p role="status">Loading your materials...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h1>Teacher Dashboard</h1>

      <p>
        Welcome! Manage and share your study materials.
      </p>

      {/* Upload section */}
      <section>
        <h2>Upload Study Material</h2>

        <FileUpload
          onUpload={handleUpload}
          defaultTitle="Upload Study Material"
          defaultVisibility="private"
          isUploading={isUploading}
        />

        {uploadMessage && (
          <p role="status" aria-live="polite">
            {uploadMessage}
          </p>
        )}

        {uploadError && (
          <p role="alert">
            {uploadError}
          </p>
        )}
      </section>

      {/* Statistics */}
      <section>
        <div className="dashboard-stats">
          <div className="stat-card">
            <h3>Total Materials</h3>
            <p>{materials.length}</p>
          </div>

          <div className="stat-card">
            <h3>Shared Materials</h3>
            <p>
              {
                materials.filter(
                  (material) =>
                    material.visibility === 'shared'
                ).length
              }
            </p>
          </div>

          <div className="stat-card">
            <h3>Private Materials</h3>
            <p>
              {
                materials.filter(
                  (material) =>
                    material.visibility === 'private'
                ).length
              }
            </p>
          </div>

          <div className="stat-card">
            <h3>Processing</h3>
            <p>
              {
                materials.filter(
                  (material) =>
                    material.status === 'processing'
                ).length
              }
            </p>
          </div>
        </div>
      </section>

      {/* Materials */}
      <section>
        <h2>My Study Materials</h2>

        <p>Total materials: {materials.length}</p>

        {/* Search */}
        <label htmlFor="material-search">
          Search your materials
        </label>

        <input
          id="material-search"
          type="text"
          placeholder="Search by title or filename..."
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
        />

        {/* File type filter */}
        <label htmlFor="teacher-file-type">
          Filter by file type
        </label>

        <select
          id="teacher-file-type"
          value={fileTypeFilter}
          onChange={(event) =>
            setFileTypeFilter(event.target.value)
          }
        >
          <option value="all">All Files</option>
          <option value="pdf">PDF</option>
          <option value="text">Text</option>
          <option value="image">Images</option>
          <option value="audio">Audio</option>
          <option value="video">Video</option>
        </select>

        {/* Material cards */}
        <div className="materials-list">
          {filteredMaterials.length > 0 ? (
            filteredMaterials.map((material) => (
              <article
                className="teacher-material-item"
                key={material.id}
              >
                <MaterialCard material={material} />

                <div className="teacher-material-actions">
                  <p>
                    Visibility: {material.visibility}
                  </p>
                  <p>Status: {material.status}</p>

                  <div className="teacher-action-buttons">
                    <button
                      type="button"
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
            <p role="status">
              {search || fileTypeFilter !== 'all'
                ? 'No materials match your search.'
                : 'No materials uploaded yet.'}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}


