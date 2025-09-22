import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { gql, useQuery } from '@apollo/client';
import SprintCard from '../Epics/components/SprintCard';
import Tabs from '../../components/Tabs';
import DetailsTab from './Tabs/DetailsTab';
import TasksTab from './Tabs/TasksTab';

const SPRINT_DETAIL_QUERY = gql`
  query Sprint($id: ID!) {
    sprint(id: $id) {
      id
      project_id
      name
      description
      start_date
      end_date
      status
      completed_at
      created_at
      updated_at
      epic {
        id
        project_id
        name
        start_date
        end_date
      }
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
  const [activeTab, setActiveTab] = useState('details');

  if (loading) return (
    <div className="flex justify-center items-center py-16">
      <span className="inline-block w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></span>
    </div>
  );
  if (error || !sprint) return <div className="text-center py-8 text-red-500">Sprint not found.</div>;

  const tabs = [
    { label: 'Details', value: 'details' },
    { label: 'Tasks', value: 'tasks' },
  ];

  return (
    <div className="w-full mx-auto">
      {sprint.end_date && new Date(sprint.end_date) < new Date() && (
        <div className="mb-4 p-4 rounded-lg bg-yellow-100 border border-yellow-300 text-yellow-800 flex items-center">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>The sprint's end date has passed.</span>
        </div>
      )}
      <div className="mb-6">
        <button
          className="mb-6 px-4 py-2 rounded bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
          onClick={() => navigate(-1)}
        >
          &larr; Back
        </button>
        <SprintCard sprint={sprint}/>
      </div>
      <Tabs tabs={tabs} active={activeTab} onChange={setActiveTab}>
        {activeTab === 'details' && <DetailsTab sprint={sprint} />}
        {activeTab === 'tasks' && <TasksTab sprint={sprint} />}
      </Tabs>
    </div>
  );
};

export default SprintDetail; 