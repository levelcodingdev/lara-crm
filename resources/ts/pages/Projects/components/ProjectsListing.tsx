import React, { useState } from 'react';
import { gql, useQuery } from '@apollo/client';
import ProjectCard from './ProjectCard';
import NewProjectModal from './NewProjectModal';
import StatsCard from '../../../components/StatsCard';

const PROJECTS_QUERY = gql`
  query Projects {
    projects {
      id
      name
      description
      status
      users {
        id
        name
        email
      }
      tasks_count
      tasks_completed
    }
  }
`;

const PROJECT_STATS_QUERY = gql`
  query ProjectStats {
    projectStats {
      active
      completed
      total
    }
  }
`;

const ProjectsListing: React.FC = () => {
  const { data, loading, error, refetch } = useQuery(PROJECTS_QUERY, {
    fetchPolicy: 'cache-and-network'
  });
  const { data: statsData, loading: statsLoading, refetch: refetchStats } = useQuery(PROJECT_STATS_QUERY, {
    fetchPolicy: 'cache-and-network'
  });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleProjectCreated = () => {
    refetch();
    refetchStats();
  };

  if (loading) return (
    <div className="flex justify-center items-center py-16">
      <span className="inline-block w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></span>
    </div>
  );
  if (error) return <div className="text-center text-red-500 py-8">Failed to load projects.</div>;

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Projects</h1>
        <button
          className="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
          onClick={() => setIsModalOpen(true)}
        >
          + Create Project
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
        <StatsCard 
          title="Active Projects"
          value={statsLoading ? '...' : statsData?.projectStats?.active ?? 0}
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-zap w-6 h-6 text-blue-600"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>}
        />
        <StatsCard 
          title="Completed Projects"
          value={statsLoading ? '...' : statsData?.projectStats?.completed ?? 0}
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-zap w-6 h-6 text-blue-600"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>}
        />
        <StatsCard 
          title="Total Projects"
          value={statsLoading ? '...' : statsData?.projectStats?.total ?? 0}
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-zap w-6 h-6 text-blue-600"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>}
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        {data?.projects?.map((project: any) => (
          <ProjectCard key={project.id} {...project} />
        ))}
      </div>
      {!loading && data?.projects.length == 0 && (
        <div className="text-center py-16">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Projects Found</h3>
          <p className="text-gray-600">There are no projects. Start by creating one now.</p>
        </div>
      </div>
      )}
      <NewProjectModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onProjectCreated={handleProjectCreated} />
    </>
  );
};

export default ProjectsListing;