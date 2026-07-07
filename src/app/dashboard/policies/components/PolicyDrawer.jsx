"use client";

import React, { useState, useEffect } from "react";
import {
  Drawer, Box, Typography, TextField, IconButton, Button,
  FormControl, FormHelperText, Divider
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";

import RTEFieldGlobal from "@/components/shared/RTEFieldGlobal";

const policyValidationSchema = z.object({
  policyName: z.string().min(3, "Policy Name must be at least 3 characters"),
  slug: z.string().min(3, "Slug must be at least 3 characters")
    .regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens"),
  heading: z.string().min(3, "Heading must be at least 3 characters"),
  content: z.string().min(10, "Content must be at least 10 characters long")
});

export default function PolicyDrawer({
  open,
  onClose,
  initialData = null,
  createMutation,
  updateMutation
}) {
  const [backendError, setBackendError] = useState(null);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm({
    resolver: zodResolver(policyValidationSchema),
    defaultValues: {
      policyName: "",
      slug: "",
      heading: "",
      content: ""
    }
  });

  const watchedPolicyName = watch("policyName");
  const watchedContent = watch("content");

  // Populate data when drawer opens / initialData changes
  useEffect(() => {
    if (open) {
      setBackendError(null);
      if (initialData) {
        reset({
          policyName: initialData.policyName || "",
          slug: initialData.slug || "",
          heading: initialData.heading || "",
          content: initialData.content || ""
        });
      } else {
        reset({
          policyName: "",
          slug: "",
          heading: "",
          content: ""
        });
      }
    }
  }, [initialData, open, reset]);

  // Auto-generate slug from policy name (only on create mode)
  useEffect(() => {
    if (!initialData && watchedPolicyName) {
      const generatedSlug = watchedPolicyName
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "") // Remove symbols
        .replace(/\s+/g, "-")         // Replace spaces with hyphens
        .replace(/-+/g, "-")          // Deduplicate hyphens
        .trim();
      setValue("slug", generatedSlug, { shouldValidate: true });
    }
  }, [watchedPolicyName, setValue, initialData]);

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      lastUpdated: new Date()
    };

    const mutation = initialData ? updateMutation : createMutation;
    const args = initialData ? { policyId: initialData._id, data: payload } : { data: payload };

    try {
      setBackendError(null);
      await mutation.mutateAsync(args);
      onClose();
    } catch (err) {
      const errMsg = err?.response?.data?.message || err?.message || "Failed to save policy";
      setBackendError(errMsg);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: "100%", md: "700px", lg: "900px" },
          display: "flex",
          flexDirection: "column",
          p: 0
        }
      }}
    >
      {/* Drawer Header */}
      <Box sx={{ px: 3, py: 2.5, display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #e5e7eb" }}>
        <div>
          <Typography variant="h6" fontWeight="bold">
            {initialData ? "Edit Policy Document" : "Create New Policy"}
          </Typography>
          <p className="text-xs text-gray-500 mt-0.5">Fill out detail parameters for this policy</p>
        </div>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Drawer Form Content (Scrollable) */}
      <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)} autoComplete="off" sx={{ flex: 1, overflowY: "auto", px: 3, py: 3, display: "flex", flexDirection: "column", gap: 3 }}>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2.5 }}>
          <FormControl fullWidth error={Boolean(errors.policyName)}>
            <TextField
              label="Policy Name"
              size="small"
              error={Boolean(errors.policyName)}
              placeholder="e.g. Terms of Service"
              {...register("policyName")}
            />
            {errors.policyName && (
              <FormHelperText>{errors.policyName.message}</FormHelperText>
            )}
          </FormControl>

          <FormControl fullWidth error={Boolean(errors.slug)}>
            <TextField
              label="Policy Slug"
              size="small"
              disabled={!!initialData}
              error={Boolean(errors.slug)}
              placeholder="e.g. terms-of-service"
              {...register("slug", {
                onChange: (e) => {
                  e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-");
                }
              })}
            />
            {errors.slug && (
              <FormHelperText>{errors.slug.message}</FormHelperText>
            )}
          </FormControl>
        </Box>

        <FormControl fullWidth error={Boolean(errors.heading)}>
          <TextField
            label="Heading Title"
            size="small"
            error={Boolean(errors.heading)}
            placeholder="e.g. EcoVillage General Terms and Conditions"
            {...register("heading")}
          />
          {errors.heading && (
            <FormHelperText>{errors.heading.message}</FormHelperText>
          )}
        </FormControl>

        {/* Rich Text Editor */}
        <Box>
          <div className="flex justify-between items-center mb-1">
            <Typography variant="subtitle2" fontWeight="bold">Policy Document Content</Typography>
            {errors.content && (
              <span className="text-red-500 text-xs font-semibold flex items-center gap-0.5">
                <ErrorOutlineIcon sx={{ fontSize: 14 }} /> {errors.content.message}
              </span>
            )}
          </div>
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <RTEFieldGlobal
              name="content"
              content={watchedContent}
              setValue={setValue}
            />
          </div>
        </Box>

        {/* Backend Error Alert Box */}
        {backendError && (
          <Box sx={{
            p: 1.5,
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

      {/* Drawer Footer Actions */}
      <Box sx={{ px: 3, py: 2, borderTop: "1px solid #e5e7eb", display: "flex", justifySelf: "flex-end", gap: 1.5, bgcolor: "#f9fafb" }}>
        <Button onClick={onClose} variant="outlined" sx={{ textTransform: "none", ml: "auto" }}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit(onSubmit)}
          variant="contained"
          color="primary"
          disabled={isLoading}
          loading={isLoading}
          loadingPosition="start"
          sx={{ textTransform: "none" }}
        >
          {initialData ? "Save Changes" : "Save Policy"}
        </Button>
      </Box>
    </Drawer>
  );
}
