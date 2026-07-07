"use client";

import React, { useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Switch, FormControlLabel, Stack, Typography,
  FormControl, InputLabel, Select, MenuItem, OutlinedInput,
  Chip, Box, CircularProgress
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useServiceSubcategories } from "@/hooks/useServiceSubcategories";
import { useServiceCategories } from "@/hooks/useServiceCategories";
import { useCities } from "@/hooks/useCities";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  image: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
  categories: z.array(z.string()).min(1, "Select at least one category"),
  availableCities: z.array(z.string()).default([]),
  active: z.boolean().default(true),
});

export default function ServiceSubcategoryDialog({ open, onClose, editingSubcategory = null }) {
  const isEditing = !!editingSubcategory;
  const { createServiceSubcategory, updateServiceSubcategory } = useServiceSubcategories();

  // Fetch all categories (max 50) for the multi-select (also load active/inactive categories)
  const { serviceCategoriesQuery } = useServiceCategories();
  const categoriesData = serviceCategoriesQuery({ page: 1, limit: 50 });
  const allCategories = categoriesData?.data?.data?.data?.categories || [];

  // Fetch all cities for city selector
  const { citiesQuery } = useCities();
  const citiesQueryData = citiesQuery({ page: 1, limit: 100 });
  const allCities = citiesQueryData?.data?.data?.data?.cities || [];

  const {
    control, handleSubmit, reset, setValue, watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", slug: "", image: "", categories: [], availableCities: [], active: true },
  });

  // Auto slug from name when creating
  const nameValue = watch("name");
  useEffect(() => {
    if (!isEditing && nameValue) {
      const generated = nameValue
        .toLowerCase().trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-");
      setValue("slug", generated, { shouldValidate: true });
    }
  }, [nameValue, isEditing, setValue]);

  // Populate form when editing
  useEffect(() => {
    if (editingSubcategory) {
      reset({
        name: editingSubcategory.name || "",
        slug: editingSubcategory.slug || "",
        image: editingSubcategory.image || "",
        categories: (editingSubcategory.categories || []).map((c) => c._id || c),
        availableCities: (editingSubcategory.availableCities || []).map(city => city._id || city),
        active: editingSubcategory.active ?? true,
      });
    } else {
      reset({ name: "", slug: "", image: "", categories: [], availableCities: [], active: true });
    }
  }, [editingSubcategory, reset]);

  const onSubmit = (values) => {
    if (isEditing) {
      updateServiceSubcategory.mutate({ id: editingSubcategory._id, data: values }, { onSuccess: onClose });
    } else {
      createServiceSubcategory.mutate(values, { onSuccess: onClose });
    }
  };

  const isPending = createServiceSubcategory.isPending || updateServiceSubcategory.isPending;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight="bold">
          {isEditing ? "Edit Subcategory" : "Add Subcategory"}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {isEditing ? "Update subcategory details." : "Fill in details to create a new service subcategory."}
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
                  label="Subcategory Name"
                  placeholder="e.g. Bathroom Cleaning"
                  fullWidth size="small"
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
                  placeholder="e.g. bathroom-cleaning"
                  fullWidth size="small"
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
                  placeholder="https://example.com/image.jpg"
                  fullWidth size="small"
                  error={!!errors.image}
                  helperText={errors.image?.message || "Static image URL (upload coming soon)"}
                />
              )}
            />

            {/* Categories multi-select */}
            <Controller
              name="categories"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth size="small" error={!!errors.categories}>
                  <InputLabel>Categories</InputLabel>
                  <Select
                    {...field}
                    multiple
                    input={<OutlinedInput label="Categories" />}
                    renderValue={(selected) => (
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                        {selected.map((id) => {
                          const cat = allCategories.find((c) => c._id === id);
                          const isInactive = cat?.active === false;
                          const label = cat ? (isInactive ? `${cat.name} (Inactive)` : cat.name) : id;
                          return (
                            <Chip
                              key={id}
                              label={label}
                              size="small"
                              sx={{ 
                                backgroundColor: isInactive ? "#fee2e2" : "#e0e7ff", 
                                color: isInactive ? "#991b1b" : "#3730a3", 
                                fontWeight: 500 
                              }}
                            />
                          );
                        })}
                      </Box>
                    )}
                    disabled={categoriesData.isLoading}
                    endAdornment={categoriesData.isLoading ? <CircularProgress size={16} sx={{ mr: 2 }} /> : null}
                  >
                    {allCategories.map((cat) => (
                      <MenuItem key={cat._id} value={cat._id}>
                        {cat.name} {!cat.active && "(Inactive)"}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.categories && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                      {errors.categories.message}
                    </Typography>
                  )}
                </FormControl>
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
                          const isInactive = city?.active === false;
                          const label = city ? (isInactive ? `${city.name} (Inactive)` : city.name) : id;
                          return (
                            <Chip
                              key={id}
                              label={label}
                              size="small"
                              sx={{ 
                                backgroundColor: isInactive ? "#fee2e2" : "#e2e8f0", 
                                color: isInactive ? "#991b1b" : "#1e293b", 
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
          <Button onClick={onClose} variant="outlined" disabled={isPending}>Cancel</Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isPending}
            loading={isPending}
            loadingPosition="start"
          >
            {isPending
              ? isEditing ? "Saving..." : "Creating..."
              : isEditing ? "Save Changes" : "Create Subcategory"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
