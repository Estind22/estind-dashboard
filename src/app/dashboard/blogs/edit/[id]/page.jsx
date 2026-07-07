"use client";

import React, { use } from "react";
import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import { useBlogs } from "@/hooks/useBlogs";
import BlogFormWizard from "../../components/BlogFormWizard";
import { CircularProgress } from "@mui/material";

export default function EditBlogPage({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const { id } = params;
  const { singleBlogQuery, updateBlog } = useBlogs();

  const { data: blogData, isLoading, isError } = singleBlogQuery(id);

  if (isLoading) {
    return (
      <InnerDashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <CircularProgress />
          <p className="text-gray-500 font-medium">Loading blog details...</p>
        </div>
      </InnerDashboardLayout>
    );
  }

  if (isError || !blogData?.data?.data) {
    return (
      <InnerDashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <p className="text-red-500 font-bold">Failed to load blog post or blog not found.</p>
        </div>
      </InnerDashboardLayout>
    );
  }

  const initialBlogData = blogData?.data?.data;

  return (
    <InnerDashboardLayout>
      <div className="mb-4">
        <h2 className="font-bold text-3xl mt-1">Edit Blog</h2>
        <p className="text-gray-500 text-base">Modify blog post details, FAQs, and SEO info.</p>
      </div>

      <BlogFormWizard
        initialData={initialBlogData}
        submitMutation={updateBlog}
        isEdit={true}
      />
    </InnerDashboardLayout>
  );
}
