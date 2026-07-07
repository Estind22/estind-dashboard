import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useBlogs = () => {
    const queryClient = useQueryClient();

    const blogsQuery = (params = {}) => {
        const safeParams = params || {};
        const filteredParams = Object.fromEntries(
            Object.entries(safeParams).filter(([_, value]) => value !== undefined && value !== null && value !== '')
        );

        return useQuery({
            queryKey: ['blogs', filteredParams],
            queryFn: () => api.get(`/blogs`, { params: filteredParams }),
            keepPreviousData: true,
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || err.message || 'Failed to fetch blogs');
            }
        });
    };

    const singleBlogQuery = (blogId, enabled = true) => {
        return useQuery({
            queryKey: ['blog', blogId],
            queryFn: () => api.get(`/blogs/view/${blogId}`),
            enabled: !!blogId && enabled,
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || err.message || 'Failed to fetch blog details');
            }
        });
    };

    const createBlog = useMutation({
        mutationFn: ({ data }) => api.post('/blogs/create', data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['blogs'] });
            toast.success('Blog created successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to create blog');
        }
    });

    const updateBlog = useMutation({
        mutationFn: ({ blogId, data }) => api.put(`/blogs/${blogId}`, data),
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['blogs'] });
            queryClient.invalidateQueries({ queryKey: ['blog', variables.blogId] });
            toast.success('Blog updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update blog');
        }
    });

    const deleteBlogMutation = useMutation({
        mutationFn: ({ blogId }) => api.delete(`/blogs/${blogId}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['blogs'] });
            toast.success('Blog deleted successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to delete blog');
        }
    });

    return {
        blogsQuery,
        singleBlogQuery,
        createBlog,
        updateBlog,
        deleteBlog: deleteBlogMutation
    };
};
