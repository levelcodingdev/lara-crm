import React from 'react';
import ModalConfirm from '../../../components/ModalConfirm';

interface DeleteTimeEntryModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  entryDescription?: string;
}

const DeleteTimeEntryModal: React.FC<DeleteTimeEntryModalProps> = ({ isOpen, onConfirm, onCancel, entryDescription }) => {
  return (
    <ModalConfirm
      isOpen={isOpen}
      onConfirm={onConfirm}
      onCancel={onCancel}
      title="Delete Time Entry"
      message={entryDescription ? `Are you sure you want to delete this time entry?\n\n"${entryDescription}"` : 'Are you sure you want to delete this time entry?'}
      confirmText="Delete"
      cancelText="Cancel"
    />
  );
};

export default DeleteTimeEntryModal; 