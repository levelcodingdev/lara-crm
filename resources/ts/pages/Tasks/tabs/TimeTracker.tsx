import React, { useState } from 'react';
import { useQuery, gql, useMutation } from '@apollo/client';
import NewTimeEntryModal from './NewTimeEntryModal';
import TimeEntryCard from './TimeEntryCard';
import DeleteTimeEntryModal from './DeleteTimeEntryModal';

const TIME_ENTRIES_QUERY = gql`
  query TimeEntries($taskId: ID!) {
    timeEntries(task_id: $taskId) {
      id
      description
      duration
      created_at
      user { id name }
    }
  }
`;

const DELETE_TIME_ENTRY = gql`
  mutation DeleteTimeEntry($id: ID!) {
    deleteTimeEntry(id: $id)
  }
`;

interface TimeTrackerProps {
  task: any;
  userId: string;
}

const TimeTracker: React.FC<TimeTrackerProps> = ({ task, userId }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const { data, loading, error, refetch } = useQuery(TIME_ENTRIES_QUERY, {
    variables: { taskId: task.id },
    skip: !task?.id,
    fetchPolicy: 'network-only',
  });
  const [deleteTimeEntry] = useMutation(DELETE_TIME_ENTRY);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState<any>(null);
  const timeEntries = data?.timeEntries || [];

  const handleDeleteRequest = (entry: any) => {
    setEntryToDelete(entry);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!entryToDelete) return;
    await deleteTimeEntry({ variables: { id: entryToDelete.id } });
    setDeleteModalOpen(false);
    setEntryToDelete(null);
    refetch();
  };

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setEntryToDelete(null);
  };

  return (
    <div className="w-full mx-auto bg-white">
      <div className="sticky top-0 z-10 bg-white rounded-t-xl pb-4 mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2 border-b border-gray-100">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">Time Tracker</h3>
          <p className="text-gray-600 mt-1 text-sm">Log your working time right here</p>
        </div>
        <button
          className="px-5 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition shadow"
          onClick={() => setModalOpen(true)}
        >
          + Log Time Entry
        </button>
      </div>
      <NewTimeEntryModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); refetch(); }}
        task={task}
        userId={userId}
        onCreated={refetch}
      />
      <div className="w-full space-y-3 mt-4">
        {loading && <div className="text-center text-gray-400">Loading...</div>}
        {error && <div className="text-center text-red-500">Failed to load time entries.</div>}
        {!loading && !error && timeEntries.length === 0 && (
          <div className="text-center text-gray-400">No time entries yet.</div>
        )}
        <div className="flex flex-col gap-3">
          {timeEntries.map((entry: any) => (
            <TimeEntryCard key={entry.id} timeEntry={entry} onDelete={() => handleDeleteRequest(entry)} />
          ))}
        </div>
        <DeleteTimeEntryModal
          isOpen={deleteModalOpen}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
          entryDescription={entryToDelete?.description}
        />
      </div>
    </div>
  );
};

export default TimeTracker; 