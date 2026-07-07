import React from 'react';
import InnerDashboardLayout from '@/components/dashboard/InnerDashboardLayout';
import { Typography, Skeleton } from '@mui/material';

export default function Loading() {
    return (
        <InnerDashboardLayout>
            {/* Header */}
            <div className="mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="font-bold text-3xl mt-1 mb-1">Assets Library</h2>
                    <p className="text-gray-500 text-sm sm:text-base">
                        Central place for brochures proposals demos and sales documents.
                    </p>
                </div>
            </div>

            {/* Skeleton loaders to give a fast initial perceived performance */}
            <div className="mt-4">
                <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 gap-2 sm:gap-3 mt-5 mb-4">
                    <Skeleton variant="rectangular" width="100%" height={100} sx={{ borderRadius: 2 }} />
                    <Skeleton variant="rectangular" width="100%" height={100} sx={{ borderRadius: 2 }} />
                </div>

                <div className="bg-card p-6 border border-border rounded-xl w-full mt-4">
                    <div className="mb-5">
                        <Skeleton variant="text" width={150} height={40} />
                        <Skeleton variant="text" width={300} height={20} />
                    </div>

                    <Skeleton variant="rectangular" width="100%" height={50} sx={{ borderRadius: 1, mb: 4 }} />
                    <Skeleton variant="rectangular" width="100%" height={400} sx={{ borderRadius: 1 }} />
                </div>
            </div>
        </InnerDashboardLayout>
    );
}
