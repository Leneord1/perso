import React from 'react';
import '../../global.css';
import { useNavigate } from 'react-router';
import ProjectTable from '../../components/ProjectTable.jsx';
import {
  githubProfileUrl,
  highlightedProjectRows,
} from '../../data/githubProjects.js';

function AllProjects() {
  const navigate = useNavigate();

  return (
    <main className="all-projects-container">
      <h1>Projects</h1>
      <p>
        Selected software projects from my résumé, portfolio, and hackathons. More repositories are on{' '}
        <a href={githubProfileUrl} className="link" target="_blank" rel="noopener noreferrer">
          GitHub
        </a>.
      </p>
      <div>
        <button
          type="button"
          className="button-primary"
          onClick={() => { void navigate('/projects/personal') }}
        >
          Personal projects
        </button>
        <button
          type="button"
          className="button-primary"
          onClick={() => { void navigate('/projects/professional') }}
        >
          Professional projects
        </button>
      </div>
      <p className="projects-lead">Highlights</p>
      <ProjectTable rows={highlightedProjectRows} />
    </main>
  );
}

export default AllProjects;
