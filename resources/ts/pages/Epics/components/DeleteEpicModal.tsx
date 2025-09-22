import React from 'react';
import ModalConfirm from '../../../components/ModalConfirm';

interface DeleteEpicModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

const DeleteEpicModal: React.FC<DeleteEpicModalProps> = ({ isOpen, onConfirm, onCancel, loading }) => {
  return (
    <ModalConfirm
      isOpen={isOpen}
      onConfirm={onConfirm}
      onCancel={onCancel}
      title="Delete Epic"
      message="Are you sure you want to delete this epic? This action cannot be undone."
      confirmText={loading ? 'Deleting...' : 'Delete'}
      cancelText="Cancel"
    />
  );
};

export default DeleteEpicModal; 