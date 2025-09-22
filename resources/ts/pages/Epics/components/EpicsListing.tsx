import { useState } from "react";
import EpicCard, { Epic } from "./EpicCard";
import NewEpicModal from "./NewEpicModal";
import { gql, useQuery, useMutation } from "@apollo/client";
import DeleteEpicModal from './DeleteEpicModal';

interface EpicsListingProps {
    projectId: string
}

const EPICS_QUERY = gql`
  query Epics($projectId: ID!, $status: String) {
    epics(projectId: $projectId, status: $status) {
      id
      name
      short_description
      description
      priority
      status
      end_date
      created_at
      updated_at
      tasks_count
      tasks_completed
    }
  }
`;

const DELETE_EPIC_MUTATION = gql`
  mutation DeleteEpic($id: ID!) {
    deleteEpic(id: $id)
  }
`;

const statusOptions = [
    { label: "All", value: undefined },
    { label: "Active", value: "active" },
    { label: "Planning", value: "planning" },
    { label: "Completed", value: "completed" },
];

const EpicsListing = ({projectId}: EpicsListingProps) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [status, setStatus] = useState<string | undefined>(undefined);
    const [deleteEpicId, setDeleteEpicId] = useState<string | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteEpic, { loading: deleting }] = useMutation(DELETE_EPIC_MUTATION);

    const { data, loading, error, refetch } = useQuery(EPICS_QUERY, {
        variables: { projectId, status },
        fetchPolicy: "cache-and-network",
    });

    const handleDelete = async () => {
        if (!deleteEpicId) return;
        await deleteEpic({ variables: { id: deleteEpicId } });
        setIsDeleteModalOpen(false);
        setDeleteEpicId(null);
        refetch();
    };

    return <>
        <div className="flex items-center justify-between mb-10">
            <h1 className="text-2xl font-bold">Epics</h1>
            <div className="flex items-center space-x-2">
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
                    onClick={() => setIsModalOpen(true)}
                >
                    + Create Epic
                </button>
            </div>
        </div>
        <div className="divide-y divide-gray-100">
            {loading && (
                <div className="flex justify-center items-center py-16">
                <span className="inline-block w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></span>
                </div>
            )}
            {!loading && data && data.epics.map((epic: Epic) => (
                <EpicCard key={epic.id} {...epic} onDelete={() => { setDeleteEpicId(epic.id); setIsDeleteModalOpen(true); }} />
            ))}
            {/* No Epics State */}
            {!loading && data?.epics?.length === 0 && (
                <div className="text-center py-16">
                    <div className="max-w-md mx-auto">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No Epics Found</h3>
                        <p className="text-gray-600">There are no epics for this project. Create some epics and tasks to get started.</p>
                    </div>
                </div>
            )}
        </div>
        <NewEpicModal projectId={projectId} isOpen={isModalOpen} onClose={() => {setIsModalOpen(false); refetch();}}/>
        <DeleteEpicModal
            isOpen={isDeleteModalOpen}
            onConfirm={handleDelete}
            onCancel={() => { setIsDeleteModalOpen(false); setDeleteEpicId(null); }}
            loading={deleting}
        />
    </>
}

export default EpicsListing;