import React, { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { gql, useQuery, useMutation } from "@apollo/client";
import KanbanBoard from './components/KanbanBoard';
import ProjectHeader from './components/ProjectHeader';
import Tabs from '../../components/Tabs';
import EpicsListing from '../Epics/components/EpicsListing';
import TimeTracker from '../TimeTracker/TimeTracker';
import DeleteProjectModal from './components/DeleteProjectModal';
import ProjectDetailsTab from './components/ProjectDetailsTab';

const PROJECT_DETAIL_QUERY = gql`
  query Project($id: ID!) {
    project(id: $id) {
      id
      name
      description
      status
      created_at
      updated_at
      user {
        id
        name
      }
      users {
        id
        name
        email
      }
    }
  }
`;

const DELETE_PROJECT_MUTATION = gql`
  mutation DeleteProject($id: ID!) {
    deleteProject(id: $id)
  }
`;

const ProjectDetail: React.FC = () => {
    const { id } = useParams<{id: string}>();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('tasks');
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    // Fetch project details
    const { data: projectData, loading: projectLoading, error: projectError } = useQuery(PROJECT_DETAIL_QUERY, {
        variables: { id },
        skip: !id,
        fetchPolicy: 'network-only',
    });

    const project = projectData?.project;

    const handleViewEpics = () => {
        navigate(`/project/${project.id}/epics`);
    };

    const handleDelete = () => {
        setIsDeleteModalOpen(false);
        navigate('/projects');
    };

    if (projectLoading) {
        return (
            <div className="flex justify-center items-center py-16">
                <span className="inline-block w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></span>
            </div>
        );
    }

    if (projectError || !project) {
        return <div className="text-center py-8 text-red-500">Project not found.</div>;
    }

    const tabs = [
        { label: 'Details', value: 'details' },
        { label: 'Epics', value: 'epics' },
        { label: 'Tasks', value: 'tasks' },
        { label: 'Time Tracker', value: 'timetracker' },
    ];

    return (
        <div className="space-y-8">
            <ProjectHeader project={project} onViewEpics={handleViewEpics} loading={projectLoading} onDelete={() => setIsDeleteModalOpen(true)} />
            <Tabs tabs={tabs} active={activeTab} onChange={setActiveTab}>
                {activeTab === 'details' && (
                    <ProjectDetailsTab project={project} />
                )}
                {activeTab === 'epics' && (
                    <EpicsListing projectId={id ?? '0'} />
                )}
                {activeTab === 'tasks' && (
                    <KanbanBoard projectId={id ?? '0'} />
                )}
                {activeTab === 'timetracker' && (
                    <TimeTracker />
                )}
            </Tabs>
            <DeleteProjectModal
                isOpen={isDeleteModalOpen}
                projectId={id ?? null}
                onDeleted={handleDelete}
                onCancel={() => setIsDeleteModalOpen(false)}
            />
        </div>
    );
};

export default ProjectDetail;