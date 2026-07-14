"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Switch, FormControlLabel, Stack, Typography,
  FormControl, InputLabel, Select, MenuItem, OutlinedInput, Box, Chip, IconButton
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useServiceCategories } from "@/hooks/useServiceCategories";
import { useCities } from "@/hooks/useCities";
import toast from "react-hot-toast";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  image: z.string().optional(),
  availableCities: z.array(z.string()).default([]),
  active: z.boolean().default(true),
});

export default function ServiceCategoryDialog({ open, onClose, editingCategory = null }) {
  const isEditing = !!editingCategory;
  const { createServiceCategory, updateServiceCategory } = useServiceCategories();
  
  // Fetch all cities (both active and inactive) so we can map names and check status
  const { citiesQuery } = useCities();
  const citiesQueryData = citiesQuery({ page: 1, limit: 100 });
  const allCities = citiesQueryData?.data?.data?.data?.cities || [];

  // Image upload states
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", slug: "", image: "", availableCities: [], active: true },
  });

  // Auto-generate slug from name while creating
  const nameValue = watch("name");
  useEffect(() => {
    if (!isEditing && nameValue) {
      const generated = nameValue
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-");
      setValue("slug", generated, { shouldValidate: true });
    }
  }, [nameValue, isEditing, setValue]);

  // Populate form when editing
  useEffect(() => {
    if (editingCategory) {
      reset({
        name: editingCategory.name || "",
        slug: editingCategory.slug || "",
        image: editingCategory.image || "",
        availableCities: (editingCategory.availableCities || []).map(city => city._id || city),
        active: editingCategory.active ?? true,
      });
      setImagePreview(editingCategory.image || "");
    } else {
      reset({ name: "", slug: "", image: "", availableCities: [], active: true });
      setImagePreview("");
    }
    setImageFile(null);
  }, [editingCategory, reset]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview("");
    setValue("image", "", { shouldDirty: true });
  };

  const onSubmit = async (values) => {
    let finalValues = { ...values };

    if (imageFile) {
      setIsUploading(true);
      const toastId = toast.loading("Uploading category image...");
      try {
        const formData = new FormData();
        formData.append("file", imageFile);
        formData.append("type", "service-categories");

        const res = await fetch("/api/r2-presign-put", {
          method: "POST",
          body: formData,
        });
        if (!res.ok) throw new Error("Failed to upload image");
        const data = await res.json();
        finalValues.image = data.publicUrl;
        toast.success("Image uploaded successfully", { id: toastId });
      } catch (error) {
        console.error(error);
        toast.error(error.message || "Image upload failed", { id: toastId });
        setIsUploading(false);
        return;
      } finally {
        setIsUploading(false);
      }
    }

    if (isEditing) {
      updateServiceCategory.mutate({ id: editingCategory._id, data: finalValues }, { onSuccess: onClose });
    } else {
      createServiceCategory.mutate(finalValues, { onSuccess: onClose });
    }
  };

  const isPending = createServiceCategory.isPending || updateServiceCategory.isPending || isUploading;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight="bold">
          {isEditing ? "Edit Service Category" : "Add Service Category"}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {isEditing ? "Update category details below." : "Fill in the details to create a new service category."}
        </Typography>
      </DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent dividers>
          <Stack spacing={3}>
            {/* Name */}
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Category Name"
                  placeholder="e.g. Cleaning"
                  fullWidth
                  size="small"
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />

            {/* Slug */}
            <Controller
              name="slug"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Slug"
                  placeholder="e.g. cleaning"
                  fullWidth
                  size="small"
                  error={!!errors.slug}
                  helperText={errors.slug?.message || "Auto-generated from name. Lowercase, numbers, hyphens only."}
                />
              )}
            />

            {/* Image Picker */}
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>Category Image (4:3 Aspect Ratio)</Typography>
              <input
                id="category-image-input"
                type="file"
                hidden
                accept="image/*"
                onChange={handleImageChange}
              />
              {imagePreview ? (
                <Box sx={{ position: "relative", width: "100%", aspectRatio: "4/3", borderRadius: 2, overflow: "hidden", border: "1px solid", borderColor: "divider" }}>
                  <img
                    src={imagePreview}
                    alt="Category Preview"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                  <IconButton
                    size="small"
                    onClick={handleRemoveImage}
                    sx={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      backgroundColor: "rgba(0,0,0,0.6)",
                      color: "white",
                      "&:hover": { backgroundColor: "rgba(0,0,0,0.8)" }
                    }}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Box>
              ) : (
                <label htmlFor="category-image-input">
                  <Box
                    sx={{
                      border: "2px dashed",
                      borderColor: "divider",
                      borderRadius: 2,
                      p: 3,
                      textAlign: "center",
                      cursor: "pointer",
                      backgroundColor: "action.hover",
                      transition: "all 0.2s",
                      "&:hover": { borderColor: "primary.main", backgroundColor: "action.selected" }
                    }}
                  >
                    <CloudUploadIcon sx={{ fontSize: 32, color: "text.secondary", mb: 1 }} />
                    <Typography variant="body2" fontWeight={500}>Click to upload category image (4:3)</Typography>
                    <Typography variant="caption" color="text.secondary">Supports JPEG, PNG, WEBP (Ratio 4:3)</Typography>
                  </Box>
                </label>
              )}
            </Box>

            {/* Available Cities Select */}
            <Controller
              name="availableCities"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth size="small" error={!!errors.availableCities}>
                  <InputLabel>Available Cities</InputLabel>
                  <Select
                    {...field}
                    multiple
                    input={<OutlinedInput label="Available Cities" />}
                    renderValue={(selected) => (
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                        {selected.map((id) => {
                          const city = allCities.find((c) => c._id === id);
                          const label = city ? (city.active ? city.name : `${city.name} (Inactive)`) : id;
                          return (
                            <Chip
                              key={id}
                              label={label}
                              size="small"
                              sx={{ 
                                backgroundColor: city?.active ? "#e2e8f0" : "#fee2e2", 
                                color: city?.active ? "#1e293b" : "#991b1b",
                                fontWeight: 500 
                              }}
                            />
                          );
                        })}
                      </Box>
                    )}
                  >
                    {allCities.map((city) => (
                      <MenuItem key={city._id} value={city._id}>
                        {city.name} {!city.active && "(Inactive)"}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />

            {/* Active */}
            <Controller
              name="active"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                      color="success"
                    />
                  }
                  label={field.value ? "Active" : "Inactive"}
                />
              )}
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button onClick={onClose} variant="outlined" disabled={isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isPending}
            loading={isPending}
            loadingPosition="start"
          >
            {isPending
              ? isEditing ? "Saving..." : "Creating..."
              : isEditing ? "Save Changes" : "Create Category"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
