import React from 'react';
import ModalConfirm from '../../../components/ModalConfirm';

interface DeleteSprintModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

const DeleteSprintModal: React.FC<DeleteSprintModalProps> = ({ isOpen, onConfirm, onCancel, loading }) => {
  return (
    <ModalConfirm
      isOpen={isOpen}
      onConfirm={onConfirm}
      onCancel={onCancel}
      title="Delete Sprint"
      message="Are you sure you want to delete this sprint? This action cannot be undone."
      confirmText={loading ? 'Deleting...' : 'Delete'}
      cancelText="Cancel"
    />
  );
};

export default DeleteSprintModal; 