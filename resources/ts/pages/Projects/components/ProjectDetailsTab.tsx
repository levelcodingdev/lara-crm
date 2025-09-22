import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { gql, useMutation, useQuery } from '@apollo/client';
import toast from 'react-hot-toast';

const UPDATE_PROJECT_MUTATION = gql`
  mutation UpdateProject($id: ID!, $input: ProjectInput!) {
    updateProject(id: $id, input: $input) {
      id
      name
      description
      status
      users {
        id
        name
        email
      }
    }
  }
`;

const GET_USERS_QUERY = gql`
  query GetUsers {
    users {
      id
      name
      email
    }
  }
`;

const schema = yup.object({
  name: yup.string().required('Project name is required'),
  description: yup.string(),
  status: yup.string().oneOf(['planning', 'active', 'completed']).required('Status is required'),
  user_ids: yup.array().of(yup.string()).optional(),
});

type FormValues = {
  name: string;
  description: string;
  status: string;
  user_ids: string[];
};

const ProjectDetailsTab: React.FC<{ project: any }> = ({ project }) => {
  const [updateProject, { loading }] = useMutation(UPDATE_PROJECT_MUTATION);
  const { data: usersData } = useQuery(GET_USERS_QUERY);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  
  const { register, handleSubmit, formState: { errors, isDirty, isSubmitting }, reset, setValue, watch } = useForm<FormValues>({
    resolver: yupResolver(schema) as any,
    defaultValues: {
      name: project.name || '',
      description: project.description || '',
      status: (project.status as 'planning' | 'active' | 'completed') || 'planning',
      user_ids: project.users?.map((user: any) => user.id).filter((id: any) => id && id !== null && id !== undefined) || [],
    },
  });

  const watchedValues = watch();
  const initialUserIds = project.users?.map((user: any) => user.id).filter((id: any) => id && id !== null && id !== undefined) || [];
  const hasUserChanges = JSON.stringify(selectedUsers.sort()) !== JSON.stringify(initialUserIds.sort());
  const isFormDirty = isDirty || hasUserChanges;

  // Initialize selected users from project data
  useEffect(() => {
    if (project.users) {
      const userIds = project.users.map((user: any) => user.id).filter((id: any) => id && id !== null && id !== undefined);
      setSelectedUsers(userIds);
      setValue('user_ids', userIds);
    }
  }, [project.users, setValue]);

  const onSubmit = async (data: FormValues) => {
    try {
      // Ensure project owner is always included and filter out any null/undefined values
      const finalUserIds = selectedUsers.includes(project.user_id) 
        ? selectedUsers 
        : [...selectedUsers, project.user_id];
      
      // Filter out any null, undefined, or empty string values
      const cleanUserIds = finalUserIds.filter(id => id && id !== null && id !== undefined && id !== '');
      
      const inputData = {
        name: data.name,
        description: data.description,
        status: data.status,
        user_ids: cleanUserIds,
      };
      await updateProject({ variables: { id: project.id, input: inputData } });
      toast.success('Project updated successfully!');
      reset(inputData);
    } catch (err: any) {
      toast.error(err.message || 'Failed to update project');
    }
  };

  const handleUserToggle = (userId: string) => {
    // Prevent removing the project owner
    if (userId === project.user_id) {
      return;
    }
    
    const newSelectedUsers = selectedUsers.includes(userId)
      ? selectedUsers.filter(id => id !== userId)
      : [...selectedUsers, userId];
    
    setSelectedUsers(newSelectedUsers);
    setValue('user_ids', newSelectedUsers);
  };

  return (
    <div className="w-full">
      <div className="flex items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Project Details</h2>
          <p className="text-gray-500 mt-1 text-sm">Edit your project information and settings</p>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Project Name</label>
          <input
            {...register('name')}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/70 placeholder-gray-400 transition-all duration-200 hover:bg-white"
            placeholder="Project name"
          />
          {errors.name && <p className="text-red-500 text-sm mt-2">{errors.name.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
          <textarea
            {...register('description')}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/70 placeholder-gray-400 resize-none transition-all duration-200 hover:bg-white"
            rows={3}
            placeholder="Project description"
          />
          {errors.description && <p className="text-red-500 text-sm mt-2">{errors.description.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
          <select
            {...register('status')}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/70 transition-all duration-200 hover:bg-white"
          >
            <option value="planning">Planning</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
          {errors.status && <p className="text-red-500 text-sm mt-2">{errors.status.message}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Team Members</label>
          <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-300 rounded-lg p-3 bg-white/70">
            {usersData?.users?.map((user: any) => (
              <label key={user.id} className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors">
                <input
                  type="checkbox"
                  checked={selectedUsers.includes(user.id)}
                  onChange={() => handleUserToggle(user.id)}
                  disabled={project.user_id === user.id}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">{user.name}</div>
                  <div className="text-xs text-gray-500">{user.email}</div>
                </div>
                <div className="flex items-center space-x-2">
                  {project.user_id === user.id && (
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">Owner</span>
                  )}
                  {selectedUsers.includes(user.id) && project.user_id !== user.id && (
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">Member</span>
                  )}
                </div>
              </label>
            ))}
            {!usersData?.users && (
              <div className="text-gray-500 text-sm">Loading users...</div>
            )}
          </div>
        </div>
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            className="px-8 py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 font-semibold shadow-lg hover:shadow-xl text-base"
            disabled={!isFormDirty || isSubmitting || loading}
          >
            {isSubmitting || loading ? (
              <span className="flex items-center"><svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Saving...</span>
            ) : (
              <span>Save Changes</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProjectDetailsTab; 