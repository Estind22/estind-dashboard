// import api from "@/lib/services/axios";
// import { useNotificationStore } from "@/stores/useNotificationStore";
// import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
// import toast from "react-hot-toast";

// export const useNotifications = () => {
//   const queryClient = useQueryClient();
//   const setNotifications = useNotificationStore((s) => s.setNotifications);

//   const notificationsQuery = useQuery({
//     queryKey: ["notifications"],
//     queryFn: async () => {
//       const res = await api.get("/notifications");
//       const data = res.data.data.notifications;
//       setNotifications(data || []);
//       return data;
//     },
//     refetchInterval: 5000,
//   });

//   const markAsRead = useMutation({
//     mutationFn: (id) => api.patch(`/notifications/${id}/read`),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["notifications"] });
//       toast.success("Notification Read")
//     }
//   });

//   return {
//     fetchNotifications: notificationsQuery.refetch,
//     isFetching: notificationsQuery.isFetching,

//     refetch: notificationsQuery.refetch,
//     markAsRead
//   };
// };
