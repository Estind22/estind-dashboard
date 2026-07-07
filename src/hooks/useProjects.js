import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useProjects = () => {
    const queryClient = useQueryClient();

    const projectsQuery = (params = {}) => {
        const filteredParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
        );
        return useQuery({
            queryKey: ['projects', filteredParams],
            queryFn: () => api.get('/projects', { params: filteredParams }),
            keepPreviousData: true,
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch projects');
            }
        });
    };

    const createProject = useMutation({
        mutationFn: (data) => api.post('/projects', data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects'] });
            toast.success('Project created successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to create project');
        }
    });

    const updateProject = useMutation({
        mutationFn: ({ id, data }) => api.put(`/projects/${id}`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects'] });
            toast.success('Project updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update project');
        }
    });

    const deleteProject = useMutation({
        mutationFn: ({ id }) => api.delete(`/projects/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects'] });
            toast.success('Project deleted successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to delete project');
        }
    });

    return { projectsQuery, createProject, updateProject, deleteProject };
};
