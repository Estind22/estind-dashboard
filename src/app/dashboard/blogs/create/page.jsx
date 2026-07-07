"use client";

import React from "react";
import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import { useBlogs } from "@/hooks/useBlogs";
import BlogFormWizard from "../components/BlogFormWizard";

export default function CreateBlogPage() {
  const { createBlog } = useBlogs();

  return (
    <InnerDashboardLayout>
      <div className="mb-4">
        <h2 className="font-bold text-3xl mt-1">Create Blog</h2>
        <p className="text-gray-500 text-base">Write and publish a new blog post to EcoVillage.</p>
      </div>

      <BlogFormWizard
        submitMutation={createBlog}
        isEdit={false}
      />
    </InnerDashboardLayout>
  );
}
