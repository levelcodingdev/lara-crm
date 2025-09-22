import React, { useState } from 'react';
import { useParams } from 'react-router';
import { useQuery, gql } from '@apollo/client';

const PROJECT_USERS_TIME_QUERY = gql`
  query ProjectUsersTime($projectId: ID!, $month: String) {
    projectUsersTime(project_id: $projectId, month: $month) {
      id
      name
      email
      totalTimeTracked
    }
  }
`;

function getCurrentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

const TimeTracker: React.FC = () => {
  const { id: projectId } = useParams();
  const [month, setMonth] = useState<string>('');
  const { data, loading, error, refetch } = useQuery(PROJECT_USERS_TIME_QUERY, {
    variables: { projectId, month: month || null },
    skip: !projectId,
    fetchPolicy: 'network-only',
  });
  const users = data?.projectUsersTime || [];

  const monthOptions = Array.from({ length: 12 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });

  return (
    <div className="w-full mx-auto bg-whitep-8">
      <h1 className="text-2xl font-bold mb-6">Project Time Tracker</h1>
      <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-700">Filter by month:</label>
          <select
            className="border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={month}
            onChange={e => { setMonth(e.target.value); refetch({ projectId, month: e.target.value || null }); }}
          >
            <option value="">All time</option>
            {monthOptions.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
        <div className="text-sm text-gray-500">{users.length} user{users.length !== 1 ? 's' : ''} tracked</div>
      </div>
      {loading && <div className="text-center text-gray-400">Loading...</div>}
      {error && <div className="text-center text-red-500">Failed to load users.</div>}
      {!loading && !error && users.length === 0 && (
        <div className="text-center text-gray-400">No users found for this project.</div>
      )}
      <div className="rounded-lg overflow-hidden border border-gray-100 bg-gray-50 divide-y divide-gray-100">
        {users.map((user: any) => (
          <div key={user.id} className="flex items-center justify-between py-4 px-4 hover:bg-blue-50 transition">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-700 text-lg uppercase shadow-sm">
                {user.name ? user.name.split(' ').map((n: string) => n[0]).join('').slice(0,2) : '?'}
              </div>
              <div>
                <div className="font-semibold text-gray-900">{user.name}</div>
                <div className="text-xs text-gray-500">{user.email}</div>
              </div>
            </div>
            <div className="text-lg font-bold text-blue-600">{((user.totalTimeTracked ?? 0) / 60).toFixed(2)} h</div>
          </div>
        ))}
        {users.length > 0 && (
          <div className="flex items-center justify-between py-4 px-4 bg-blue-50 font-semibold text-blue-900 text-base">
            <span>Total</span>
            <span>
              {((users.reduce((sum: number, u: any) => sum + (u.totalTimeTracked ?? 0), 0)) / 60).toFixed(2)} h
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TimeTracker; 