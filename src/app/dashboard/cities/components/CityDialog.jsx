"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Switch, FormControlLabel, Stack, Typography,
  IconButton, Box, Chip
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCities } from "@/hooks/useCities";
import toast from "react-hot-toast";

const citySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  image: z.string().optional(),
  icon: z.string().optional(),
  alternateNames: z.array(z.string()).default([]),
  active: z.boolean().default(true),
});

export default function CityDialog({ open, onClose, editingCity = null }) {
  const isEditing = !!editingCity;
  const { createCity, updateCity } = useCities();
  const [newAltName, setNewAltName] = useState("");
  // States for Image Picker
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [iconFile, setIconFile] = useState(null);
  const [iconPreview, setIconPreview] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(citySchema),
    defaultValues: {
      name: "",
      slug: "",
      image: "",
      icon: "",
      alternateNames: [],
      active: true,
    },
  });

  const alternateNames = watch("alternateNames") || [];

  // Auto-generate slug from name when creating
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
    if (editingCity) {
      reset({
        name: editingCity.name || "",
        slug: editingCity.slug || "",
        image: editingCity.image || "",
        icon: editingCity.icon || "",
        alternateNames: editingCity.alternateNames || [],
        active: editingCity.active ?? true,
      });
      setImagePreview(editingCity.image || "");
      setIconPreview(editingCity.icon || "");
    } else {
      reset({ name: "", slug: "", image: "", icon: "", alternateNames: [], active: true });
      setImagePreview("");
      setIconPreview("");
    }
    setImageFile(null);
    setIconFile(null);
  }, [editingCity, reset]);

  const handleAddAltName = () => {
    const trimmed = newAltName.trim().toLowerCase();
    if (trimmed && !alternateNames.includes(trimmed)) {
      setValue("alternateNames", [...alternateNames, trimmed], { shouldDirty: true });
      setNewAltName("");
    }
  };

  const handleRemoveAltName = (nameToRemove) => {
    setValue("alternateNames", alternateNames.filter(n => n !== nameToRemove), { shouldDirty: true });
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleIconChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setIconFile(file);
      setIconPreview(URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview("");
    setValue("image", "", { shouldDirty: true });
  };

  const handleRemoveIcon = () => {
    setIconFile(null);
    setIconPreview("");
    setValue("icon", "", { shouldDirty: true });
  };

  const onSubmit = async (values) => {
    let finalValues = { ...values };

    if (imageFile || iconFile) {
      setIsUploading(true);
      const toastId = toast.loading("Uploading images...");
      try {
        if (imageFile) {
          const formData = new FormData();
          formData.append("file", imageFile);
          formData.append("type", "cities");

          const res = await fetch("/api/r2-presign-put", {
            method: "POST",
            body: formData,
          });
          if (!res.ok) throw new Error("Failed to upload city image");
          const data = await res.json();
          finalValues.image = data.publicUrl;
        }

        if (iconFile) {
          const formData = new FormData();
          formData.append("file", iconFile);
          formData.append("type", "city-icons");

          const res = await fetch("/api/r2-presign-put", {
            method: "POST",
            body: formData,
          });
          if (!res.ok) throw new Error("Failed to upload city icon");
          const data = await res.json();
          finalValues.icon = data.publicUrl;
        }
        toast.success("Images uploaded successfully", { id: toastId });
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
      updateCity.mutate({ id: editingCity._id, data: finalValues }, { onSuccess: onClose });
    } else {
      createCity.mutate(finalValues, { onSuccess: onClose });
    }
  };

  const isPending = createCity.isPending || updateCity.isPending || isUploading;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight="bold">
          {isEditing ? "Edit City" : "Add New City"}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {isEditing ? "Update city details below." : "Fill in the city details to add it to the platform."}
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
                  label="City Name"
                  placeholder="e.g. New Delhi"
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
                  placeholder="e.g. new-delhi"
                  fullWidth
                  size="small"
                  error={!!errors.slug}
                  helperText={errors.slug?.message || "Auto-generated from name. Lowercase letters, numbers, hyphens only."}
                />
              )}
            />

            {/* Alternate Names Input List */}
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>Alternate Names (for Geolocation Matching)</Typography>
              <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
                <TextField
                  placeholder="e.g. gurgaon"
                  size="small"
                  fullWidth
                  value={newAltName}
                  onChange={(e) => setNewAltName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddAltName();
                    }
                  }}
                />
                <Button variant="outlined" onClick={handleAddAltName} startIcon={<AddIcon />}>
                  Add
                </Button>
              </Box>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 1 }}>
                {alternateNames.map((name, index) => (
                  <Chip
                    key={index}
                    label={name}
                    onDelete={() => handleRemoveAltName(name)}
                    size="small"
                    sx={{ textTransform: "capitalize" }}
                  />
                ))}
              </Box>
            </Box>

            {/* Image Picker */}
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>City Image</Typography>
              <input
                id="city-image-input"
                type="file"
                hidden
                accept="image/*"
                onChange={handleImageChange}
              />
              {imagePreview ? (
                <Box sx={{ position: "relative", width: "100%", height: 160, borderRadius: 2, overflow: "hidden", border: "1px solid", borderColor: "divider" }}>
                  <img
                    src={imagePreview}
                    alt="City Preview"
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
                <label htmlFor="city-image-input">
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
                    <Typography variant="body2" fontWeight={500}>Click to upload city image</Typography>
                    <Typography variant="caption" color="text.secondary">Supports JPEG, PNG, WEBP</Typography>
                  </Box>
                </label>
              )}
            </Box>

            {/* Icon Picker */}
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>City Icon</Typography>
              <input
                id="city-icon-input"
                type="file"
                hidden
                accept="image/*"
                onChange={handleIconChange}
              />
              {iconPreview ? (
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Box sx={{ position: "relative", width: 64, height: 64, borderRadius: 2, overflow: "hidden", border: "1px solid", borderColor: "divider" }}>
                    <img
                      src={iconPreview}
                      alt="Icon Preview"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    <IconButton
                      size="small"
                      onClick={handleRemoveIcon}
                      sx={{
                        position: "absolute",
                        top: 2,
                        right: 2,
                        p: 0.2,
                        backgroundColor: "rgba(0,0,0,0.6)",
                        color: "white",
                        "&:hover": { backgroundColor: "rgba(0,0,0,0.8)" }
                      }}
                    >
                      <CloseIcon sx={{ fontSize: 12 }} />
                    </IconButton>
                  </Box>
                  <Typography variant="caption" color="text.secondary">Icon selected</Typography>
                </Box>
              ) : (
                <label htmlFor="city-icon-input">
                  <Box
                    sx={{
                      border: "2px dashed",
                      borderColor: "divider",
                      borderRadius: 2,
                      p: 2,
                      textAlign: "center",
                      cursor: "pointer",
                      backgroundColor: "action.hover",
                      transition: "all 0.2s",
                      "&:hover": { borderColor: "primary.main", backgroundColor: "action.selected" }
                    }}
                  >
                    <CloudUploadIcon sx={{ fontSize: 24, color: "text.secondary", mb: 0.5 }} />
                    <Typography variant="body2" fontWeight={500}>Click to upload city icon</Typography>
                  </Box>
                </label>
              )}
            </Box>

            {/* Active toggle */}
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
            {isPending ? (isEditing ? "Saving..." : "Creating...") : (isEditing ? "Save Changes" : "Create City")}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
