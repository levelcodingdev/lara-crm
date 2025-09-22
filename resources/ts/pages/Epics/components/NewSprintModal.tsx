import React from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { gql, useMutation } from "@apollo/client";
import toast from "react-hot-toast";
import Modal from "../../../components/Modal";

const CREATE_SPRINT_MUTATION = gql`
  mutation CreateSprint($input: SprintInput!) {
    createSprint(input: $input) {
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
  name: yup.string().required("Sprint name is required"),
  description: yup.string().nullable().default(null),
  start_date: yup.string().nullable().default(null),
  end_date: yup.string().nullable().default(null),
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
};

interface NewSprintModalProps {
  isOpen: boolean;
  onClose: () => void;
  epic: any;
  onSprintCreated?: () => void;
}

const NewSprintModal: React.FC<NewSprintModalProps> = ({ 
  isOpen, 
  onClose, 
  epic, 
  onSprintCreated 
}) => {
  const [createSprint, { loading }] = useMutation(CREATE_SPRINT_MUTATION);
  
  const { 
    register, 
    handleSubmit, 
    formState: { errors, isSubmitting }, 
    reset 
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      start_date: "",
      end_date: "",
    },
  });

  const onSubmit = async (data: FormValues) => {
    try {
      // Ensure we have the required IDs
      if (!epic?.id) {
        throw new Error("Epic ID is required");
      }
      
      if (!epic?.project_id) {
        throw new Error("Project ID is required");
      }
      
      console.log("Creating sprint with data:", {
        ...data,
        project_id: epic.project_id,
        epic_id: epic.id,
      });
      
      await createSprint({
        variables: {
          input: {
            ...data,
            project_id: epic.project_id,
            epic_id: epic.id,
          },
        },
      });
      
      toast.success("Sprint created successfully!");
      reset();
      onClose();
      onSprintCreated?.();
    } catch (err: any) {
      console.error("Error creating sprint:", err);
      toast.error(err.message || "Failed to create sprint");
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      <div className="w-full max-w-md">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Create New Sprint</h2>
          <p className="text-gray-600 mt-1">Add a new sprint to {epic?.name}</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sprint Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register("name")}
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
              {...register("description")}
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
                {...register("start_date")}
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
                {...register("end_date")}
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

          {/* Custom validation error for date range */}
          {errors.end_date && errors.end_date.type === 'end_date_after_start_date' && (
            <p className="text-red-500 text-sm flex items-center">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              End date must be after start date
            </p>
          )}

          <div className="flex items-center justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-all duration-200 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 font-medium flex items-center space-x-2 shadow-lg hover:shadow-xl"
              disabled={isSubmitting || loading}
            >
              {isSubmitting || loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <span>Create Sprint</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default NewSprintModal; 