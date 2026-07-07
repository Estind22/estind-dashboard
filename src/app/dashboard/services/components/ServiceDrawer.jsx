"use client";

import React, { useEffect, useState } from "react";
import {
  Drawer, Button, TextField, Switch, FormControlLabel, Stack, Typography,
  FormControl, InputLabel, Select, MenuItem, CircularProgress, Box, IconButton,
  Divider, Card, CardContent
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useServices } from "@/hooks/useServices";
import { useServiceSubcategories } from "@/hooks/useServiceSubcategories";
import { useServiceCategories } from "@/hooks/useServiceCategories";
import { useCities } from "@/hooks/useCities";
import RTEFieldGlobal from "@/components/shared/RTEFieldGlobal";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  image: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
  details: z.string().default(""),
  subcategory: z.string().min(1, "Subcategory is required"),
  category: z.string().min(1, "Category is required"),
  basePrice: z.coerce.number().min(0, "Base price must be positive"),
  cityPricing: z.array(
    z.object({
      city: z.string().min(1, "City is required"),
      price: z.coerce.number().min(0, "Price must be positive"),
    })
  ).default([]),
  active: z.boolean().default(true),
});

export default function ServiceDrawer({ open, onClose, editingService = null }) {
  const isEditing = !!editingService;
  const { createService, updateService } = useServices();

  // Fetch lists for selectors (max 50)
  const { serviceCategoriesQuery } = useServiceCategories();
  const { serviceSubcategoriesQuery } = useServiceSubcategories();
  const { citiesQuery } = useCities();

  const categoriesQuery = serviceCategoriesQuery({ page: 1, limit: 50, active: "true" });
  const subcategoriesQuery = serviceSubcategoriesQuery({ page: 1, limit: 50, active: "true" });
  const citiesDataQuery = citiesQuery({ page: 1, limit: 50, active: "true" });

  const allCategories = categoriesQuery?.data?.data?.data?.categories || [];
  const allSubcategories = subcategoriesQuery?.data?.data?.data?.subcategories || [];
  const allCities = citiesDataQuery?.data?.data?.data?.cities || [];

  const {
    control, handleSubmit, reset, setValue, watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "", slug: "", image: "", details: "",
      subcategory: "", category: "", basePrice: 0,
      cityPricing: [], active: true
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "cityPricing"
  });

  const nameValue = watch("name");
  const subcategoryValue = watch("subcategory");
  const cityPricingValue = watch("cityPricing") || [];

  // Get currently selected city IDs to filter them out of other rows
  const selectedCityIds = cityPricingValue.map(item => item.city).filter(Boolean);

  // Auto slug from name
  useEffect(() => {
    if (!isEditing && nameValue) {
      const generated = nameValue
        .toLowerCase().trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-");
      setValue("slug", generated, { shouldValidate: true });
    }
  }, [nameValue, isEditing, setValue]);

  // Set category implicitly when subcategory changes
  useEffect(() => {
    if (subcategoryValue) {
      const sub = allSubcategories.find(s => s._id === subcategoryValue);
      if (sub && Array.isArray(sub.categories) && sub.categories.length > 0) {
        // Automatically assign first category of subcategory
        setValue("category", sub.categories[0]._id || sub.categories[0]);
      }
    }
  }, [subcategoryValue, allSubcategories, setValue]);

  // Populate edit values
  useEffect(() => {
    if (editingService) {
      reset({
        name: editingService.name || "",
        slug: editingService.slug || "",
        image: editingService.image || "",
        details: editingService.details || "",
        subcategory: editingService.subcategory?._id || editingService.subcategory || "",
        category: editingService.category?._id || editingService.category || "",
        basePrice: editingService.basePrice || 0,
        cityPricing: (editingService.cityPricing || []).map(cp => ({
          city: cp.city?._id || cp.city,
          price: cp.price
        })),
        active: editingService.active ?? true,
      });
    } else {
      reset({
        name: "", slug: "", image: "", details: "",
        subcategory: "", category: "", basePrice: 0,
        cityPricing: [], active: true
      });
    }
  }, [editingService, reset]);

  const onSubmit = (values) => {
    if (isEditing) {
      updateService.mutate({ id: editingService._id, data: values }, { onSuccess: onClose });
    } else {
      createService.mutate(values, { onSuccess: onClose });
    }
  };

  const isPending = createService.isPending || updateService.isPending;

  // Find remaining cities not selected yet
  const availableCities = allCities.filter(c => !selectedCityIds.includes(c._id));

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: { width: { xs: "100%", sm: 550 }, p: 3, boxSizing: "border-box" }
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Typography variant="h6" fontWeight="bold">
          {isEditing ? "Edit Service" : "Add Service"}
        </Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider sx={{ mb: 3 }} />

      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={3} sx={{ pb: 8 }}>
          {/* Name */}
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Service Name"
                placeholder="e.g. Premium Bathroom Cleaning"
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
                placeholder="e.g. premium-bathroom-cleaning"
                fullWidth size="small"
                error={!!errors.slug}
                helperText={errors.slug?.message}
              />
            )}
          />

          {/* Image */}
          <Controller
            name="image"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Image URL"
                placeholder="https://example.com/service.jpg"
                fullWidth size="small"
                error={!!errors.image}
                helperText={errors.image?.message}
              />
            )}
          />

          {/* Subcategory */}
          <Controller
            name="subcategory"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth size="small" error={!!errors.subcategory}>
                <InputLabel>Subcategory</InputLabel>
                <Select {...field} label="Subcategory">
                  {allSubcategories.map(sub => (
                    <MenuItem key={sub._id} value={sub._id}>
                      {sub.name}
                    </MenuItem>
                  ))}
                </Select>
                {errors.subcategory && (
                  <Typography variant="caption" color="error">{errors.subcategory.message}</Typography>
                )}
              </FormControl>
            )}
          />

          {/* Implicit Category Display */}
          <Controller
            name="category"
            control={control}
            render={({ field }) => {
              const activeCat = allCategories.find(c => c._id === field.value);
              return (
                <TextField
                  label="Category (Auto-assigned)"
                  value={activeCat?.name || "No Category Assigned"}
                  InputProps={{ readOnly: true }}
                  fullWidth size="small"
                  disabled
                />
              );
            }}
          />

          {/* Base Price */}
          <Controller
            name="basePrice"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                type="number"
                label="Base Price (₹)"
                fullWidth size="small"
                error={!!errors.basePrice}
                helperText={errors.basePrice?.message}
              />
            )}
          />

          {/* City Wise Pricing Card */}
          <Card variant="outlined">
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Typography variant="subtitle2" fontWeight="bold">City-Wise Pricing</Typography>
                <Button
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => append({ city: "", price: 0 })}
                  variant="outlined"
                  disabled={availableCities.length === 0}
                >
                  Add City Price
                </Button>
              </Box>

              <Stack spacing={2}>
                {fields.map((item, index) => {
                  const currentCityId = cityPricingValue[index]?.city;
                  return (
                    <Box key={item.id} sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                      <Controller
                        name={`cityPricing.${index}.city`}
                        control={control}
                        render={({ field }) => (
                          <FormControl size="small" sx={{ flex: 1 }}>
                            <InputLabel>City</InputLabel>
                            <Select {...field} label="City">
                              {allCities.map(c => {
                                // Render city option if it matches current selected city, or is not selected anywhere else
                                const isAvailable = c._id === currentCityId || !selectedCityIds.includes(c._id);
                                if (!isAvailable) return null;
                                return (
                                  <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>
                                );
                              })}
                            </Select>
                          </FormControl>
                        )}
                      />
                      <Controller
                        name={`cityPricing.${index}.price`}
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            type="number"
                            label="Price (₹)"
                            size="small"
                            sx={{ width: 120 }}
                          />
                        )}
                      />
                      <IconButton color="error" onClick={() => remove(index)}>
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  )
                }
                )}
              </Stack>
            </CardContent>
          </Card>

          {/* Details (RTE) */}
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>Details / Description</Typography>
            <Controller
              name="details"
              control={control}
              render={({ field }) => (
                <RTEFieldGlobal
                  name="details"
                  content={field.value}
                  setValue={setValue}
                />
              )}
            />
          </Box>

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

        <Box sx={{
          position: "fixed", bottom: 0, right: 0,
          width: { xs: "100%", sm: 550 }, bgcolor: "background.paper",
          p: 2, borderTop: "1px solid rgba(0,0,0,0.1)",
          display: "flex", justifyContent: "flex-end", gap: 1, zIndex: 10
        }}>
          <Button onClick={onClose} variant="outlined" disabled={isPending}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={isPending} loading={isPending}>
            {isEditing ? "Save Changes" : "Create Service"}
          </Button>
        </Box>
      </form>
    </Drawer>
  );
}
