import DeleteSprintModal from '../DeleteSprintModal';
import { gql, useMutation } from '@apollo/client';

const DELETE_SPRINT_MUTATION = gql`
  mutation DeleteSprint($id: ID!) {
    deleteSprint(id: $id)
  }
`;

const SprintsTab: React.FC<{ epic: any }> = ({ epic }) => {
  const [deleteSprintId, setDeleteSprintId] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteSprint, { loading: deleting }] = useMutation(DELETE_SPRINT_MUTATION);

  const handleDelete = async () => {
    if (!deleteSprintId) return;
    await deleteSprint({ variables: { id: deleteSprintId } });
    setIsDeleteModalOpen(false);
    setDeleteSprintId(null);
    refetch();
  };

  return (
    <div className="space-y-8">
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