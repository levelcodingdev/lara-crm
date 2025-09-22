import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { gql, useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import Modal from '../../../components/Modal';

const CREATE_TIME_ENTRY = gql`
  mutation CreateTimeEntry($input: TimeEntryInput!) {
    createTimeEntry(input: $input) {
      id
      description
      duration
      created_at
    }
  }
`;

const schema = yup.object({
  description: yup.string().nullable().default(''),
  duration: yup.number().required('Duration is required').min(1, 'Must be at least 1 minute'),
}).required();

type FormValues = {
  description: string | null;
  duration: number;
};

interface NewTimeEntryModalProps {
  open: boolean;
  onClose: () => void;
  task: any;
  userId: string;
  onCreated?: () => void;
}

const NewTimeEntryModal: React.FC<NewTimeEntryModalProps> = ({ open, onClose, task, userId, onCreated }) => {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: yupResolver(schema) as any,
    defaultValues: { description: '', duration: 60 },
  });
  const [createTimeEntry, { loading }] = useMutation(CREATE_TIME_ENTRY);

  const onSubmit = async (values: FormValues) => {
    try {
      await createTimeEntry({
        variables: {
          input: {
            task_id: task.id,
            description: values.description,
            duration: values.duration,
          },
        },
      });
      toast.success('Time entry created!');
      reset();
      onClose();
      onCreated && onCreated();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create time entry');
    }
  };

  React.useEffect(() => {
    if (!open) reset();
  }, [open, reset]);

  return (
    <Modal isOpen={open} onClose={onClose}>
      <h2 className="text-xl font-bold mb-4">Log Time Entry</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea {...register('description')} className="w-full border rounded-lg px-3 py-2 min-h-[60px]" placeholder="What did you work on? (optional)" />
          {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
          <input type="number" min={1} step={1} {...register('duration', { valueAsNumber: true })} className="w-full border rounded-lg px-3 py-2" />
          {errors.duration && <p className="text-xs text-red-500 mt-1">{errors.duration.message}</p>}
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <button type="button" className="px-4 py-2 rounded bg-gray-200 text-gray-700 hover:bg-gray-300" onClick={onClose} disabled={isSubmitting || loading}>Cancel</button>
          <button type="submit" className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60" disabled={isSubmitting || loading}>Log Time</button>
        </div>
      </form>
    </Modal>
  );
};

export default NewTimeEntryModal; 