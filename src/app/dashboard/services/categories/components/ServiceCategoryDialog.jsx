"use client";

import React, { useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Switch, FormControlLabel, Stack, Typography,
  FormControl, InputLabel, Select, MenuItem, OutlinedInput, Box, Chip
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useServiceCategories } from "@/hooks/useServiceCategories";
import { useCities } from "@/hooks/useCities";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  image: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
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
    } else {
      reset({ name: "", slug: "", image: "", availableCities: [], active: true });
    }
  }, [editingCategory, reset]);

  const onSubmit = (values) => {
    if (isEditing) {
      updateServiceCategory.mutate({ id: editingCategory._id, data: values }, { onSuccess: onClose });
    } else {
      createServiceCategory.mutate(values, { onSuccess: onClose });
    }
  };

  const isPending = createServiceCategory.isPending || updateServiceCategory.isPending;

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

            {/* Image URL */}
            <Controller
              name="image"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Image URL (optional)"
                  placeholder="https://example.com/category.jpg"
                  fullWidth
                  size="small"
                  error={!!errors.image}
                  helperText={errors.image?.message || "Paste a static image URL (upload feature coming soon)"}
                />
              )}
            />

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
