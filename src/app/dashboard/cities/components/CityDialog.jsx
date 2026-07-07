"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Switch, FormControlLabel, Stack, Typography,
  IconButton, Box, Chip
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCities } from "@/hooks/useCities";

const citySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  image: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
  icon: z.string().max(10, "Icon should be short (emoji or code)").optional(),
  alternateNames: z.array(z.string()).default([]),
  active: z.boolean().default(true),
});

export default function CityDialog({ open, onClose, editingCity = null }) {
  const isEditing = !!editingCity;
  const { createCity, updateCity } = useCities();
  const [newAltName, setNewAltName] = useState("");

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
    } else {
      reset({ name: "", slug: "", image: "", icon: "", alternateNames: [], active: true });
    }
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

  const onSubmit = async (values) => {
    if (isEditing) {
      updateCity.mutate({ id: editingCity._id, data: values }, { onSuccess: onClose });
    } else {
      createCity.mutate(values, { onSuccess: onClose });
    }
  };

  const isPending = createCity.isPending || updateCity.isPending;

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

            {/* Image URL */}
            <Controller
              name="image"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Image URL"
                  placeholder="https://example.com/city.jpg"
                  fullWidth
                  size="small"
                  error={!!errors.image}
                  helperText={errors.image?.message || "Paste a static image URL (upload feature coming soon)"}
                />
              )}
            />

            {/* Icon */}
            <Controller
              name="icon"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Icon (optional)"
                  placeholder="🏙️ or icon class"
                  fullWidth
                  size="small"
                  error={!!errors.icon}
                  helperText={errors.icon?.message || "Emoji or short icon code"}
                />
              )}
            />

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
