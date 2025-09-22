import React, { useState } from 'react';
import Modal from '../../../components/Modal';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { gql, useMutation, useQuery } from '@apollo/client';
import toast from 'react-hot-toast';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProjectCreated?: () => void;
}

const USERS_QUERY = gql`
  query Users {
    users {
      id
      name
      email
    }
  }
`;

const CREATE_PROJECT_MUTATION = gql`
  mutation CreateProject($input: ProjectInput!) {
    createProject(input: $input) {
      id
      name
      description
      status
      created_at
      updated_at
      users {
        id
        name
        email
      }
    }
  }
`;

const schema = yup.object({
  name: yup.string().required('Project name is required'),
  description: yup.string().nullable().optional(),
  status: yup.string().oneOf(['planning', 'in progress', 'done']).required('Status is required'),
  user_ids: yup.array().of(yup.string()).min(1, 'At least one user must be selected').required('Users are required'),
});

type FormValues = any;

const NewProjectModal: React.FC<NewProjectModalProps> = ({ isOpen, onClose, onProjectCreated }) => {
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

  const { data: usersData, loading: usersLoading } = useQuery(USERS_QUERY);
  const users = usersData?.users || [];

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset, setValue, watch } = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: {
      status: 'planning',
      description: null,
      user_ids: [],
    },
  });

  const [createProject] = useMutation(CREATE_PROJECT_MUTATION);

  const handleUserToggle = (userId: string) => {
    const newSelectedUsers = selectedUsers.includes(userId)
      ? selectedUsers.filter(id => id !== userId)
      : [...selectedUsers, userId];
    
    setSelectedUsers(newSelectedUsers);
    setValue('user_ids', newSelectedUsers);
  };

  const onSubmit = async (data: FormValues) => {
    try {
      await createProject({ variables: { input: data } });
      toast.success('Project created successfully!');
      reset();
      setSelectedUsers([]);
      onClose();
      if (onProjectCreated) onProjectCreated();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create project');
    }
  };

  const getSelectedUserNames = () => {
    return users
      .filter((user: any) => selectedUsers.includes(user.id))
      .map((user: any) => user.name)
      .join(', ');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="w-md max-w-lg">
        <h2 className="text-xl font-bold mb-4">Create New Project</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block mb-1 font-medium">Name</label>
            <input
              type="text"
              {...register('name')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white placeholder-gray-400"
              placeholder="Project name"
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
          </div>
          
          <div>
            <label className="block mb-1 font-medium">Description</label>
            <textarea
              {...register('description')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white placeholder-gray-400"
              placeholder="Project description (optional)"
              rows={3}
            />
            {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>}
          </div>
          
          <div>
            <label className="block mb-1 font-medium">Status</label>
            <select
              {...register('status')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white placeholder-gray-400"
            >
              <option value="planning">Planning</option>
              <option value="in progress">In Progress</option>
              <option value="done">Done</option>
            </select>
            {errors.status && <p className="text-red-500 text-sm mt-1">{errors.status.message}</p>}
          </div>

          <div>
            <label className="block mb-1 font-medium">Team Members</label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-left flex items-center justify-between"
              >
                <span className={selectedUsers.length > 0 ? 'text-gray-900' : 'text-gray-400'}>
                  {selectedUsers.length > 0 ? getSelectedUserNames() : 'Select team members...'}
                </span>
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {isUserDropdownOpen && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {usersLoading ? (
                    <div className="p-4 text-center text-gray-500">Loading users...</div>
                  ) : (
                    <div className="py-2">
                      {users.map((user: any) => (
                        <label
                          key={user.id}
                          className="flex items-center px-4 py-2 hover:bg-gray-50 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedUsers.includes(user.id)}
                            onChange={() => handleUserToggle(user.id)}
                            className="mr-3 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <div>
                            <div className="font-medium text-gray-900">{user.name}</div>
                            <div className="text-sm text-gray-500">{user.email}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            {errors.user_ids && <p className="text-red-500 text-sm mt-1">{errors.user_ids.message}</p>}
            {selectedUsers.length > 0 && (
              <p className="text-sm text-gray-600 mt-1">
                {selectedUsers.length} user{selectedUsers.length !== 1 ? 's' : ''} selected
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              className="px-4 py-2 rounded bg-gray-100 text-gray-700 hover:bg-gray-200"
              onClick={() => { 
                reset(); 
                setSelectedUsers([]);
                onClose(); 
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default NewProjectModal;
