import React from 'react';
import { Link } from 'react-router';
import StatusBadge from '../../../components/StatusBadge';

interface ProjectHeaderProps {
  project: any;
  onViewEpics: () => void;
  loading?: boolean;
  onDelete?: () => void;
}

const ProjectHeader: React.FC<ProjectHeaderProps> = ({ project, onViewEpics, loading, onDelete }) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-16">
        <span className="inline-block w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></span>
      </div>
    );
  }
  if (!project) return null;

  return (
    <div className="glass-effect rounded-2xl border border-gray-200 p-8">
      <div className="flex items-center justify-between mb-6">
        <div className="">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{project.name}</h1>
          <p className="text-gray-600 text-lg">{project.description}</p>
        </div>
        <div className="flex items-center space-x-4">
          <StatusBadge status={project.status} />
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
              {project.user?.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
            </div>
            <span className="text-sm text-gray-600">{project.user?.name}</span>
          </div>
          {onDelete && (
            <button
              className="p-2 rounded-lg text-red-500 hover:text-white hover:bg-red-500 transition-all duration-200"
              title="Delete Project"
              onClick={onDelete}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
            </button>
          )}
        </div>
      </div>
      {/* Team Members Section */}
      {project.users && project.users.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Team Members</h3>
          <div className="flex flex-wrap gap-2">
            {project.users.map((user: any) => (
              <div key={user.id} className="flex items-center space-x-2 bg-gray-100 px-3 py-2 rounded-lg">
                <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                  {user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                </div>
                <span className="text-sm text-gray-700">{user.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectHeader; 