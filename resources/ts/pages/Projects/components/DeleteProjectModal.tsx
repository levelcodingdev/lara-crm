import React from 'react';
import ModalConfirm from '../../../components/ModalConfirm';
import { gql, useMutation } from '@apollo/client';

interface DeleteProjectModalProps {
  isOpen: boolean;
  projectId: string | null;
  onDeleted: () => void;
  onCancel: () => void;
}

const DELETE_PROJECT_MUTATION = gql`
  mutation DeleteProject($id: ID!) {
    deleteProject(id: $id)
  }
`;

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

const DeleteProjectModal: React.FC<DeleteProjectModalProps> = ({ isOpen, projectId, onDeleted, onCancel }) => {
  const [deleteProject, { loading }] = useMutation(DELETE_PROJECT_MUTATION, {
    update: (cache, { data }) => {
      if (data?.deleteProject) {
        // Remove the deleted project from the projects cache
        const existingProjects = cache.readQuery({ query: PROJECTS_QUERY }) as any;
        if (existingProjects?.projects) {
          cache.writeQuery({
            query: PROJECTS_QUERY,
            data: {
              projects: existingProjects.projects.filter((project: any) => project.id !== projectId)
            }
          });
        }

        // Update project stats cache
        const existingStats = cache.readQuery({ query: PROJECT_STATS_QUERY });
        if (existingStats) {
          // We need to refetch stats since we don't know the exact counts
          cache.evict({ fieldName: 'projectStats' });
          cache.gc();
        }
      }
    }
  });

  const handleConfirm = async () => {
    if (!projectId) return;
    await deleteProject({ variables: { id: projectId } });
    onDeleted();
  };

  return (
    <ModalConfirm
      isOpen={isOpen}
      onConfirm={handleConfirm}
      onCancel={onCancel}
      title="Delete Project"
      message="Are you sure you want to delete this project? This action cannot be undone."
      confirmText={loading ? 'Deleting...' : 'Delete'}
      cancelText="Cancel"
    />
  );
};

export default DeleteProjectModal; 