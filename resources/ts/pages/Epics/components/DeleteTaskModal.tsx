import React from 'react';
import ModalConfirm from '../../../components/ModalConfirm';

interface DeleteTaskModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

const DeleteTaskModal: React.FC<DeleteTaskModalProps> = ({ isOpen, onConfirm, onCancel, loading }) => {
  return (
    <ModalConfirm
      isOpen={isOpen}
      onConfirm={onConfirm}
      onCancel={onCancel}
      title="Delete Task"
      message="Are you sure you want to delete this task? This action cannot be undone."
      confirmText={loading ? 'Deleting...' : 'Delete'}
      cancelText="Cancel"
    />
  );
};

export default DeleteTaskModal; 