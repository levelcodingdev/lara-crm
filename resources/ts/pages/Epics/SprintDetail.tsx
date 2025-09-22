import React from 'react';
import { useParams, useNavigate } from 'react-router';
import { gql, useQuery } from '@apollo/client';
import TaskCard from './components/TaskCard';

const SPRINT_DETAIL_QUERY = gql`
  query Sprint($id: ID!) {
    sprint(id: $id) {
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

const SprintDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, loading, error } = useQuery(SPRINT_DETAIL_QUERY, { variables: { id } });
  const sprint = data?.sprint;

  if (loading) return (
    <div className="flex justify-center items-center py-16">
      <span className="inline-block w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></span>
    </div>
  );
  if (error || !sprint) return <div className="text-center py-8 text-red-500">Sprint not found.</div>;

  return (
    <div className="max-w-3xl mx-auto py-8">
      <button
        className="mb-6 px-4 py-2 rounded bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
        onClick={() => navigate(-1)}
      >
        &larr; Back
      </button>
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{sprint.name}</h1>
        <div className="flex items-center gap-4 mb-2">
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
            sprint.status === 'completed' ? 'bg-green-100 text-green-700' :
            sprint.status === 'active' ? 'bg-blue-100 text-blue-700' :
            sprint.status === 'planning' ? 'bg-yellow-100 text-yellow-700' :
            'bg-gray-100 text-gray-600'
          }`}>
            {sprint.status.charAt(0).toUpperCase() + sprint.status.slice(1)}
          </span>
          <span className="text-sm text-gray-500">
            {sprint.start_date && sprint.end_date
              ? `${new Date(sprint.start_date).toLocaleDateString()} - ${new Date(sprint.end_date).toLocaleDateString()}`
              : 'No dates set'}
          </span>
        </div>
        {sprint.description && <p className="text-gray-700 mb-2">{sprint.description}</p>}
      </div>
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Tasks in this Sprint</h2>
        {sprint.tasks && sprint.tasks.length > 0 ? (
          <div className="space-y-4">
            {sprint.tasks.map((task: any) => (
              
            ))}
          </div>
        ) : (
          <div className="text-gray-400 text-sm italic">No tasks in this sprint.</div>
        )}
      </div>
    </div>
  );
};

export default SprintDetail; 