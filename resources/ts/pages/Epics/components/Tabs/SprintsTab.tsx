import React, { useState } from "react";
import { gql, useQuery, useMutation } from "@apollo/client";
import SprintCard from "../SprintCard";
import NewSprintModal from "../NewSprintModal";
import DeleteSprintModal from '../DeleteSprintModal';

const SPRINTS_QUERY = gql`
  query Sprints($epicId: ID!, $status: String) {
    sprints(epicId: $epicId, status: $status) {
      id
      name
      description
      start_date
      end_date
      status
      completed_at
      created_at
      updated_at
      tasks {
        id
        title
        short_description
        description
        priority
        estimated_hours
        due_date
        status
        owner { id name }
        assignee { id name }
        sprint { id name }
      }
    }
  }
`;

const DELETE_SPRINT_MUTATION = gql`
  mutation DeleteSprint($id: ID!) {
    deleteSprint(id: $id)
  }
`;

const SprintsTab: React.FC<{ epic: any }> = ({ epic }) => {
  const statusOptions = [
      { label: "All", value: undefined },
      { label: "Active", value: "active" },
      { label: "Planning", value: "planning" },
      { label: "Completed", value: "completed" },
  ];
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [isNewSprintModalOpen, setIsNewSprintModalOpen] = useState(false);
  const [deleteSprintId, setDeleteSprintId] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteSprint, { loading: deleting }] = useMutation(DELETE_SPRINT_MUTATION);

  const { data, loading, error, refetch } = useQuery(SPRINTS_QUERY, {
    variables: { 
      epicId: epic.id,
      status: status 
    },
    fetchPolicy: "cache-and-network",
  });

  const sprints = data?.sprints || [];

  const handleSprintCreated = () => {
    refetch();
  };

  const handleDelete = async () => {
    if (!deleteSprintId) return;
    await deleteSprint({ variables: { id: deleteSprintId } });
    setIsDeleteModalOpen(false);
    setDeleteSprintId(null);
    refetch();
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">Sprints</h3>
            <p className="text-gray-600 mt-1">Manage your sprints right here</p>
          </div>
          <div className="flex items-center">
            {statusOptions.map(opt => (
              <button
                key={opt.label}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${status === opt.value || (status === undefined && opt.value === undefined) ? "bg-gray-100 text-gray-700" : "text-gray-600 hover:bg-gray-50"}`}
                onClick={() => setStatus(opt.value)}
                disabled={loading}
              >
                {opt.label}
              </button>
            ))}
            <button
              className="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
              onClick={() => setIsNewSprintModalOpen(true)}
            >
              + Add Sprint
            </button>
          </div>
        </div>

        <div className="flex justify-center items-center py-16">
          <span className="inline-block w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">Sprints</h3>
            <p className="text-gray-600 mt-1">Manage your sprints right here</p>
          </div>
          <div className="flex items-center">
            {statusOptions.map(opt => (
              <button
                key={opt.label}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${status === opt.value || (status === undefined && opt.value === undefined) ? "bg-gray-100 text-gray-700" : "text-gray-600 hover:bg-gray-50"}`}
                onClick={() => setStatus(opt.value)}
              >
                {opt.label}
              </button>
            ))}
            <button
              className="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
              onClick={() => setIsNewSprintModalOpen(true)}
            >
              + Add Sprint
            </button>
          </div>
        </div>

        <div className="text-center py-8">
          <div className="text-red-500 mb-4">
            <svg className="w-12 h-12 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <p className="text-lg font-medium">Failed to load sprints</p>
          </div>
          <p className="text-gray-600 mb-4">{error.message}</p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">Sprints</h3>
          <p className="text-gray-600 mt-1">
            {sprints.length === 0 
              ? "No sprints found" 
              : `${sprints.length} sprint${sprints.length === 1 ? '' : 's'} found`
            }
          </p>
        </div>
        <div className="flex items-center">
          {statusOptions.map(opt => (
            <button
              key={opt.label}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${status === opt.value || (status === undefined && opt.value === undefined) ? "bg-gray-100 text-gray-700" : "text-gray-600 hover:bg-gray-50"}`}
              onClick={() => setStatus(opt.value)}
            >
              {opt.label}
            </button>
          ))}
          <button
            className="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
            onClick={() => setIsNewSprintModalOpen(true)}
          >
            + Add Sprint
          </button>
        </div>
      </div>

      {sprints.length === 0 ? (
        <div className="text-center py-16">
          <h3 className="text-lg font-medium text-gray-900 mb-2">No sprints yet</h3>
          <p className="text-gray-600 mb-6">Get started by creating your first sprint for this epic.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {sprints.map((sprint: any) => (
            <SprintCard 
              key={sprint.id} 
              sprint={sprint}
              onDelete={() => { setDeleteSprintId(sprint.id); setIsDeleteModalOpen(true); }}
            />
          ))}
        </div>
      )}

      <NewSprintModal
        isOpen={isNewSprintModalOpen}
        onClose={() => setIsNewSprintModalOpen(false)}
        epic={epic}
        onSprintCreated={handleSprintCreated}
      />
      <DeleteSprintModal
        isOpen={isDeleteModalOpen}
        onConfirm={handleDelete}
        onCancel={() => { setIsDeleteModalOpen(false); setDeleteSprintId(null); }}
        loading={deleting}
      />
    </div>
  );
};

export default SprintsTab; 