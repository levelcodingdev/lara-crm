import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { gql, useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import Modal from '../../../components/Modal';

const UPDATE_SPRINT_MUTATION = gql`
  mutation UpdateSprint($id: ID!, $input: SprintUpdateInput!) {
    updateSprint(id: $id, input: $input) {
      id
      name
      description
      start_date
      end_date
      status
      project_id
      epic_id
    }
  }
`;

const schema = yup.object({
  name: yup.string().required('Sprint name is required'),
  description: yup.string().nullable().default(null),
  start_date: yup.string().nullable().default(null),
  end_date: yup.string().nullable().default(null),
  status: yup.string().oneOf(['planning', 'active', 'completed']).required(),
}).test('end_date_after_start_date', 'End date must be after start date', function(value) {
  if (value.start_date && value.end_date) {
    return new Date(value.end_date) > new Date(value.start_date);
  }
  return true;
});

type FormValues = {
  name: string;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  status: 'planning' | 'active' | 'completed';
};

const DetailsTab: React.FC<{ sprint: any }> = ({ sprint }) => {
  const [updateSprint, { loading }] = useMutation(UPDATE_SPRINT_MUTATION);
  const [showIncompleteModal, setShowIncompleteModal] = useState(false);
  const { register, handleSubmit, formState: { errors, isDirty, isSubmitting }, reset, watch, setValue, getValues } = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: sprint.name || '',
      description: sprint.description || '',
      start_date: sprint.start_date || '',
      end_date: sprint.end_date || '',
      status: sprint.status || 'planning',
    },
  });

  const tasks = sprint.tasks || [];
  const hasIncompleteTasks = tasks.some((t: any) => t.status !== 'done');
  const watchedStatus = watch('status');
  const watchedStartDate = watch('start_date');
  const watchedEndDate = watch('end_date');

  // Epic date validation
  const epic = sprint.epic;
  let epicDateError = '';
  if (epic) {
    if (watchedEndDate && epic.end_date && watchedEndDate > epic.end_date) {
      epicDateError = `Sprint end date cannot be after epic's end date (${epic.end_date})`;
    }
    if (watchedStartDate && epic.start_date && watchedStartDate < epic.start_date) {
      epicDateError = `Sprint start date cannot be before epic's start date (${epic.start_date})`;
    }
  }

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value as 'planning' | 'active' | 'completed';
    if (value === 'completed' && hasIncompleteTasks) {
      setShowIncompleteModal(true);
      setValue('status', sprint.status as 'planning' | 'active' | 'completed', { shouldValidate: false });
    } else {
      setValue('status', value);
    }
  };

  const onSubmit = async (data: FormValues) => {
    if (epicDateError) return;
    try {
      await updateSprint({ variables: { id: sprint.id, input: data } });
      toast.success('Sprint updated successfully!');
      reset(data);
    } catch (err: any) {
      toast.error(err.message || 'Failed to update sprint');
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mx-auto">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sprint Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            {...register('name')}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/50 backdrop-blur-sm placeholder-gray-400 transition-all duration-200 hover:bg-white/70"
            placeholder="Enter sprint name"
          />
          {errors.name && (
            <p className="text-red-500 text-sm mt-2 flex items-center">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.name.message}
            </p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            {...register('description')}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/50 backdrop-blur-sm placeholder-gray-400 transition-all duration-200 hover:bg-white/70 resize-none"
            rows={3}
            placeholder="Describe the sprint goals and objectives"
          />
          {errors.description && (
            <p className="text-red-500 text-sm mt-2 flex items-center">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.description.message}
            </p>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date
            </label>
            <input
              type="date"
              {...register('start_date')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/50 backdrop-blur-sm transition-all duration-200 hover:bg-white/70"
            />
            {errors.start_date && (
              <p className="text-red-500 text-sm mt-2 flex items-center">
                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.start_date.message}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date
            </label>
            <input
              type="date"
              {...register('end_date')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/50 backdrop-blur-sm transition-all duration-200 hover:bg-white/70"
            />
            {errors.end_date && (
              <p className="text-red-500 text-sm mt-2 flex items-center">
                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.end_date.message}
              </p>
            )}
          </div>
        </div>
        {epicDateError && (
          <div className="text-red-500 text-sm mt-2 flex items-center">
            <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {epicDateError}
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status <span className="text-red-500">*</span>
          </label>
          <select
            {...register('status')}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/50 backdrop-blur-sm transition-all duration-200 hover:bg-white/70"
            onChange={handleStatusChange}
            value={watchedStatus}
          >
            <option value="planning">Planning</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
          {errors.status && (
            <p className="text-red-500 text-sm mt-2 flex items-center">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.status.message}
            </p>
          )}
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
            disabled={isSubmitting || loading || !!epicDateError}
          >
            {isSubmitting || loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
      <Modal isOpen={showIncompleteModal} onClose={() => setShowIncompleteModal(false)}>
        <div className="max-w-3xl">
          <div className="p-4 text-center">
          <h2 className="text-lg font-semibold mb-2">Cannot Complete Sprint</h2>
          <p className="text-gray-700 mb-4">There are still tasks in this sprint that have not been completed. Please complete all tasks before marking the sprint as completed.</p>
        </div>
        </div>
      </Modal>
    </>
  );
};

export default DetailsTab; 