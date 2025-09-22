import React from "react";
import Modal from "../../../components/Modal";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { gql, useMutation } from '@apollo/client';
import toast from 'react-hot-toast';

interface NewEpicModalProps {
    projectId: string;
    isOpen: boolean;
    onClose: () => void;
}

const CREATE_EPIC_MUTATION = gql`
  mutation CreateEpic($input: EpicInput!) {
    createEpic(input: $input) {
      id
      name
      description
      priority
      status
      end_date
      created_at
      updated_at
    }
  }
`;

const schema = yup.object({
    name: yup.string().required("Epic name is required"),
    short_description: yup.string().nullable().optional(),
    priority: yup.string().oneOf(["low", "medium", "high", "critical"]).required("Priority is required"),
    estimated_hours: yup.number().nullable().typeError('Estimated hours must be a number').min(0, 'Must be positive').optional(),
    end_date: yup.string().nullable().default(null),
});

type FormValues = any;

const NewEpicModal: React.FC<NewEpicModalProps> = ({ projectId, isOpen, onClose }) => {
    const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<FormValues>({
        resolver: yupResolver(schema),
        defaultValues: {
            priority: "medium",
            short_description: null,
            end_date: null,
        },
    });

    const [createEpic] = useMutation(CREATE_EPIC_MUTATION);

    const onSubmit = async (data: FormValues) => {
        try {
            await createEpic({ variables: { input: { ...data, project_id: projectId, end_date: data.end_date || null, estimated_hours: data.estimated_hours === '' ? null : data.estimated_hours } } });
            toast.success('Epic created successfully!');
            reset();
            onClose();
        } catch (err: any) {
            toast.error(err.message || 'Failed to create epic');
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <div className="w-md max-w-md">
                <h2 className="text-xl font-bold mb-4">Create New Epic</h2>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block mb-1 font-medium">Name</label>
                        <input
                            type="text"
                            {...register("name")}
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white placeholder-gray-400"
                            placeholder="Epic name"
                        />
                        {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">Short Description</label>
                        <textarea
                            {...register("short_description")}
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white placeholder-gray-400"
                            placeholder="Short description (optional)"
                            rows={3}
                        />
                        {errors.short_description && <p className="text-red-500 text-sm mt-1">{errors.short_description.message}</p>}
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">Priority</label>
                        <select
                            {...register("priority")}
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white placeholder-gray-400"
                        >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                            <option value="critical">Critical</option>
                        </select>
                        {errors.priority && <p className="text-red-500 text-sm mt-1">{errors.priority.message}</p>}
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">Estimated Hours</label>
                        <input
                            type="number"
                            step="0.1"
                            min="0"
                            {...register("estimated_hours")}
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white placeholder-gray-400"
                            placeholder="Estimated hours (optional)"
                        />
                        {errors.estimated_hours && <p className="text-red-500 text-sm mt-1">{errors.estimated_hours.message}</p>}
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">End Date</label>
                        <input
                            type="date"
                            {...register("end_date")}
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white placeholder-gray-400"
                        />
                        {errors.end_date && <p className="text-red-500 text-sm mt-1">{errors.end_date.message}</p>}
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            className="px-4 py-2 rounded bg-gray-100 text-gray-700 hover:bg-gray-200"
                            onClick={() => { reset(); onClose(); }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Creating..." : "Create"}
                        </button>
                    </div>
                </form>
            </div>
        </Modal>
    );
};

export default NewEpicModal;