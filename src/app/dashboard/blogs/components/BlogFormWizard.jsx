"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import {
  Button, Box, TextField, FormControl, Typography,
  Paper, IconButton, Divider, Tooltip, FormControlLabel, Switch
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import SaveIcon from "@mui/icons-material/Save";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import toast from "react-hot-toast";

import RTEFieldGlobal from "@/components/shared/RTEFieldGlobal";

const blogValidationSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters long"),
  slug: z.string().min(3, "Slug must be at least 3 characters long")
    .regex(/^[a-z0-9-]+$/, "Slug must only contain lowercase letters, numbers, and hyphens"),
  excerpt: z.string().optional().default(""),
  author: z.string().min(2, "Author name is required").default("Admin"),
  content: z.string().min(10, "Content must be at least 10 characters long"),
  status: z.enum(["draft", "published"]).default("draft"),
  active: z.boolean().default(true),
  featured: z.boolean().default(false),
  faqs: z.array(z.object({
    question: z.string().min(1, "Question is required"),
    answer: z.string().min(1, "Answer is required")
  })).default([]),
  metaTitle: z.string().optional().default(""),
  metaDescription: z.string().optional().default(""),
  metaKeywords: z.string().optional().default(""),
  canonicalUrl: z.string().optional().default("")
});

const STEPS = [
  { id: 1, label: "Basic Info", desc: "Title, slug, and author" },
  { id: 2, label: "Content", desc: "Rich text blog content" },
  { id: 3, label: "FAQs & SEO", desc: "FAQs and metadata" }
];

export default function BlogFormWizard({
  initialData = null,
  submitMutation,
  isEdit = false
}) {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(1);
  const [backendError, setBackendError] = useState(null);

  const { register, handleSubmit, setValue, watch, trigger, control, formState: { errors } } = useForm({
    resolver: zodResolver(blogValidationSchema),
    defaultValues: {
      title: "",
      slug: "",
      excerpt: "",
      author: "Admin",
      content: "",
      status: "draft",
      active: true,
      featured: false,
      faqs: [],
      metaTitle: "",
      metaDescription: "",
      metaKeywords: "",
      canonicalUrl: ""
    }
  });

  const { fields: faqFields, append: appendFaq, remove: removeFaq } = useFieldArray({
    control,
    name: "faqs"
  });

  // Populate initial values in edit mode
  useEffect(() => {
    if (initialData) {
      setValue("title", initialData.title || "");
      setValue("slug", initialData.slug || "");
      setValue("excerpt", initialData.excerpt || "");
      setValue("author", initialData.author || "Admin");
      setValue("content", initialData.content || "");
      setValue("status", initialData.status || "draft");
      setValue("active", initialData.active ?? true);
      setValue("featured", initialData.featured ?? false);
      setValue("faqs", initialData.faqs || []);
      setValue("metaTitle", initialData.seo?.metaTitle || "");
      setValue("metaDescription", initialData.seo?.metaDescription || "");
      setValue("metaKeywords", Array.isArray(initialData.seo?.metaKeywords) ? initialData.seo.metaKeywords.join(", ") : "");
      setValue("canonicalUrl", initialData.seo?.canonicalUrl || "");
    }
  }, [initialData, setValue]);

  const watchedTitle = watch("title");
  const watchedContent = watch("content");
  const watchedFeatured = watch("featured");
  const watchedActive = watch("active");

  // Auto-generate slug from title
  useEffect(() => {
    if (!isEdit && watchedTitle) {
      const generatedSlug = watchedTitle
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "") // Remove symbols
        .replace(/\s+/g, "-")         // Replace spaces with hyphens
        .replace(/-+/g, "-")          // Deduplicate hyphens
        .trim();
      setValue("slug", generatedSlug, { shouldValidate: true });
    }
  }, [watchedTitle, setValue, isEdit]);

  const handleNextStep = async () => {
    let fieldsToValidate = [];
    if (activeStep === 1) {
      fieldsToValidate = ["title", "slug", "author"];
    } else if (activeStep === 2) {
      fieldsToValidate = ["content"];
    }

    const isValid = await trigger(fieldsToValidate);
    if (isValid) {
      setActiveStep((prev) => Math.min(prev + 1, 3));
    } else {
      toast.error("Please resolve validation errors before moving forward.");
    }
  };

  const handlePrevStep = () => {
    setActiveStep((prev) => Math.max(prev - 1, 1));
  };

  const processFormSubmit = async (formData, publishMode = false) => {
    // Structure payload according to Blog Model Schema
    const payload = {
      title: formData.title,
      slug: formData.slug,
      excerpt: formData.excerpt,
      author: formData.author,
      content: formData.content,
      status: publishMode ? "published" : "draft",
      active: formData.active,
      featured: formData.featured,
      categories: [], // currently category is omitted
      faqs: formData.faqs,
      seo: {
        metaTitle: formData.metaTitle,
        metaDescription: formData.metaDescription,
        metaKeywords: formData.metaKeywords ? formData.metaKeywords.split(",").map(k => k.trim()).filter(Boolean) : [],
        canonicalUrl: formData.canonicalUrl
      }
    };

    try {
      setBackendError(null);
      const args = isEdit ? { blogId: initialData._id, data: payload } : { data: payload };
      await submitMutation.mutateAsync(args);
      router.push("/dashboard/blogs");
    } catch (err) {
      const errMsg = err?.response?.data?.message || err?.message || "Failed to save blog post";
      setBackendError(errMsg);
      toast.error(errMsg);
    }
  };

  const handleSaveDraft = handleSubmit((data) => {
    processFormSubmit(data, false);
  });

  const handlePublish = handleSubmit((data) => {
    processFormSubmit(data, true);
  });

  const isSaving = submitMutation.isPending;

  return (
    <div className="flex flex-col md:flex-row gap-6 w-full mt-4">
      {/* Left Sidebar Steps */}
      <Paper variant="outlined" className="w-full md:w-64 shrink-0 p-4 h-fit sticky top-4 rounded-xl">
        <div className="flex flex-col gap-6">
          <div className="pb-2 border-b border-border">
            <Typography variant="subtitle1" fontWeight="bold">Blog Wizard</Typography>
            <p className="text-xs text-gray-500">Follow the steps to write a post</p>
          </div>

          <div className="flex flex-col gap-5">
            {STEPS.map((step) => {
              const isActive = activeStep === step.id;
              const isCompleted = activeStep > step.id;
              return (
                <div
                  key={step.id}
                  onClick={async () => {
                    if (step.id < activeStep) {
                      setActiveStep(step.id);
                    } else if (step.id > activeStep) {
                      // Validate before leaping forward
                      let fields = [];
                      if (activeStep === 1) fields = ["title", "slug", "author"];
                      if (activeStep === 2) fields = ["content"];
                      const isValid = await trigger(fields);
                      if (isValid) {
                        setActiveStep(step.id);
                      }
                    }
                  }}
                  className={`flex gap-3 items-start cursor-pointer transition-colors p-2 rounded-lg ${isActive ? "bg-primary/5 border border-primary/20" : "hover:bg-gray-50"}`}
                >
                  <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center font-bold text-sm ${isActive ? "bg-primary text-white" : isCompleted ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-400"}`}>
                    {isCompleted ? <CheckCircleIcon sx={{ fontSize: 18 }} /> : step.id}
                  </div>
                  <div>
                    <Typography variant="body2" fontWeight={isActive ? "bold" : "medium"} className={isActive ? "text-primary" : "text-gray-700"}>
                      {step.label}
                    </Typography>
                    <p className="text-[11px] text-gray-400 leading-tight">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Paper>

      {/* Right Content Form */}
      <Paper variant="outlined" className="flex-1 p-6 rounded-xl min-h-[500px] flex flex-col justify-between">
        <Box sx={{ flex: 1, mb: 4 }}>
          {/* Step 1: Basic Info */}
          {activeStep === 1 && (
            <div className="flex flex-col gap-5">
              <Typography variant="h6" fontWeight="bold">Basic Information</Typography>
              <Divider />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormControl fullWidth error={Boolean(errors.title)}>
                  <TextField
                    label="Blog Title"
                    placeholder="Enter blog post title"
                    size="small"
                    error={Boolean(errors.title)}
                    helperText={errors.title?.message}
                    {...register("title")}
                  />
                </FormControl>

                <FormControl fullWidth error={Boolean(errors.slug)}>
                  <TextField
                    label="Blog Slug"
                    placeholder="e.g. my-awesome-post"
                    size="small"
                    error={Boolean(errors.slug)}
                    helperText={errors.slug?.message}
                    {...register("slug", {
                      onChange: (e) => {
                        e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-");
                      }
                    })}
                  />
                </FormControl>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormControl fullWidth error={Boolean(errors.author)}>
                  <TextField
                    label="Author"
                    placeholder="Author name"
                    size="small"
                    error={Boolean(errors.author)}
                    helperText={errors.author?.message}
                    {...register("author")}
                  />
                </FormControl>

                <div className="flex gap-4 items-center">
                  <FormControlLabel
                    control={
                      <Switch
                        checked={watchedFeatured}
                        onChange={(e) => setValue("featured", e.target.checked)}
                        color="primary"
                      />
                    }
                    label={<span style={{ fontSize: "14px", fontWeight: 600 }}>Featured Post</span>}
                  />

                  <FormControlLabel
                    control={
                      <Switch
                        checked={watchedActive}
                        onChange={(e) => setValue("active", e.target.checked)}
                        color="primary"
                      />
                    }
                    label={<span style={{ fontSize: "14px", fontWeight: 600 }}>Active Status</span>}
                  />
                </div>
              </div>

              <FormControl fullWidth>
                <TextField
                  label="Excerpt"
                  placeholder="Provide a short description / preview text for the blog post..."
                  multiline
                  rows={3}
                  size="small"
                  {...register("excerpt")}
                />
              </FormControl>

              {/* Static Image Placeholder Info Box */}
              <Box sx={{ p: 2, bgcolor: "#f8fafc", border: "1px dashed #cbd5e1", borderRadius: 2 }}>
                <Typography variant="subtitle2" fontWeight="bold" color="text.secondary">
                  Featured Image (Statics Mode)
                </Typography>
                <p className="text-xs text-gray-400 mt-1">
                  Image uploading is bypassed currently. The blog will render with a premium static cover thumbnail.
                </p>
              </Box>
            </div>
          )}

          {/* Step 2: Content Editor */}
          {activeStep === 2 && (
            <div className="flex flex-col gap-5">
              <div className="flex justify-between items-center">
                <Typography variant="h6" fontWeight="bold">Write Blog Content</Typography>
                {errors.content && (
                  <span className="text-red-500 text-xs font-semibold flex items-center gap-0.5">
                    <ErrorOutlineIcon sx={{ fontSize: 14 }} /> {errors.content.message}
                  </span>
                )}
              </div>
              <Divider />

              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <RTEFieldGlobal
                  name="content"
                  content={watchedContent}
                  setValue={setValue}
                />
              </div>
            </div>
          )}

          {/* Step 3: FAQs & SEO */}
          {activeStep === 3 && (
            <div className="flex flex-col gap-6">
              {/* FAQs Sub-section */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <Typography variant="h6" fontWeight="bold">Frequently Asked Questions (FAQs)</Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() => appendFaq({ question: "", answer: "" })}
                    sx={{ textTransform: "none" }}
                  >
                    Add FAQ
                  </Button>
                </div>
                <Divider />

                <div className="flex flex-col gap-4 mt-3">
                  {faqFields.length === 0 ? (
                    <p className="text-sm text-gray-400 italic">No FAQs added yet. Click Add FAQ to list any questions.</p>
                  ) : (
                    faqFields.map((field, idx) => (
                      <div key={field.id} className="flex gap-2 items-start bg-gray-50 p-3 rounded-lg border border-gray-200">
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
                          <TextField
                            label={`Question #${idx + 1}`}
                            placeholder="Question"
                            size="small"
                            fullWidth
                            {...register(`faqs.${idx}.question`)}
                            error={Boolean(errors.faqs?.[idx]?.question)}
                          />
                          <TextField
                            label={`Answer #${idx + 1}`}
                            placeholder="Answer"
                            size="small"
                            fullWidth
                            {...register(`faqs.${idx}.answer`)}
                            error={Boolean(errors.faqs?.[idx]?.answer)}
                          />
                        </div>
                        <IconButton color="error" size="small" onClick={() => removeFaq(idx)} sx={{ mt: 0.5 }}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* SEO Sub-section */}
              <div>
                <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>SEO Information</Typography>
                <Divider />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <FormControl fullWidth>
                    <TextField
                      label="Meta Title"
                      placeholder="Title for search engines"
                      size="small"
                      {...register("metaTitle")}
                    />
                  </FormControl>

                  <FormControl fullWidth>
                    <TextField
                      label="Canonical URL"
                      placeholder="e.g. https://ecovillage.com/blog/slug"
                      size="small"
                      {...register("canonicalUrl")}
                    />
                  </FormControl>
                </div>

                <div className="grid grid-cols-1 gap-4 mt-4">
                  <FormControl fullWidth>
                    <TextField
                      label="Meta Keywords (Comma Separated)"
                      placeholder="e.g. eco, village, lifestyle, green"
                      size="small"
                      {...register("metaKeywords")}
                    />
                  </FormControl>

                  <FormControl fullWidth>
                    <TextField
                      label="Meta Description"
                      placeholder="Brief metadata description for search engines"
                      multiline
                      rows={2}
                      size="small"
                      {...register("metaDescription")}
                    />
                  </FormControl>
                </div>
              </div>
            </div>
          )}

          {/* Backend Error Alert Box */}
          {backendError && (
            <Box sx={{
              p: 1.5,
              mt: 3,
              border: "1px solid #fecaca",
              bgcolor: "#fef2f2",
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              gap: 1
            }}>
              <ErrorOutlineIcon sx={{ color: "#dc2626", fontSize: 20 }} />
              <Typography variant="body2" sx={{ color: "#dc2626", fontWeight: 600 }}>
                Error: {backendError}
              </Typography>
            </Box>
          )}
        </Box>

        {/* Footer Actions */}
        <div className="flex justify-between items-center border-t border-border pt-4">
          <Button
            variant="outlined"
            onClick={handlePrevStep}
            disabled={activeStep === 1 || isSaving}
            startIcon={<ArrowBackIcon />}
            sx={{ textTransform: "none" }}
          >
            Back
          </Button>

          <div className="flex gap-3">
            <Button
              variant="outlined"
              color="secondary"
              onClick={handleSaveDraft}
              disabled={isSaving}
              startIcon={<SaveIcon />}
              sx={{ textTransform: "none" }}
            >
              Save Draft
            </Button>

            {activeStep < 3 ? (
              <Button
                variant="contained"
                onClick={handleNextStep}
                disabled={isSaving}
                endIcon={<ArrowForwardIcon />}
                sx={{ textTransform: "none" }}
              >
                Next
              </Button>
            ) : (
              <Button
                variant="contained"
                color="primary"
                onClick={handlePublish}
                disabled={isSaving}
                loading={isSaving}
                loadingPosition="start"
                sx={{ textTransform: "none" }}
              >
                {isSaving ? "Publishing..." : "Publish"}
              </Button>
            )}
          </div>
        </div>
      </Paper>
    </div>
  );
}
