"use client";

import React, { useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Switch, FormControlLabel, Stack, Typography,
  IconButton, Box, MenuItem, Select, FormControl, InputLabel, FormHelperText,
  Tooltip, Alert
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocalities } from "@/hooks/useLocalities";
import { useCities } from "@/hooks/useCities";
import CityDialog from "../../cities/components/CityDialog";

const localityFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  city: z.string().min(1, "City selection is required"),
  active: z.boolean().default(true),
});

export default function LocalityDialog({ open, onClose, editingLocality = null }) {
  const isEditing = !!editingLocality;
  const { createLocality, updateLocality } = useLocalities();
  const { citiesQuery } = useCities();
  const [cityDialogOpen, setCityDialogOpen] = React.useState(false);

  const citiesData = citiesQuery({ active: "true" });
  const citiesList = citiesData?.data?.data?.data?.cities || [];

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(localityFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      city: "",
      active: true,
    },
  });

  const nameValue = watch("name");

  // Auto-generate slug from name (runs on name changes in both Create and Edit mode)
  useEffect(() => {
    if (nameValue) {
      const generated = nameValue
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-");
      setValue("slug", generated, { shouldValidate: true });
    }
  }, [nameValue, setValue]);

  // Populate form fields when editing
  useEffect(() => {
    if (editingLocality) {
      reset({
        name: editingLocality.name || "",
        slug: editingLocality.slug || "",
        city: editingLocality.city?._id || editingLocality.city || "",
        active: editingLocality.active ?? true,
      });
    } else {
      reset({ name: "", slug: "", city: "", active: true });
    }
  }, [editingLocality, reset]);

  const onSubmit = async (values) => {
    if (isEditing) {
      updateLocality.mutate({ id: editingLocality._id, data: values }, { onSuccess: onClose });
    } else {
      createLocality.mutate(values, { onSuccess: onClose });
    }
  };

  const isPending = createLocality.isPending || updateLocality.isPending;

  // Retrieve any API request errors to display directly inside the Dialog
  const apiErrorMsg =
    createLocality.error?.response?.data?.message ||
    createLocality.error?.message ||
    updateLocality.error?.response?.data?.message ||
    updateLocality.error?.message ||
    "";

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontWeight: "bold" }}>
        <span>{isEditing ? "Edit Locality Details" : "Add Locality"}</span>
        <IconButton onClick={onClose} size="small" disabled={isPending}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent dividers>
          <Stack spacing={3}>
            {/* Display error inside the dialog box */}
            {apiErrorMsg && (
              <Alert severity="error" onClose={() => {
                if (createLocality.reset) createLocality.reset();
                if (updateLocality.reset) updateLocality.reset();
              }}>
                {apiErrorMsg}
              </Alert>
            )}

            {/* Parent City Selector (Moved to Top) */}
            <Controller
              name="city"
              control={control}
              render={({ field }) => (
                <Stack direction="row" spacing={1} alignItems="center" sx={{ width: "100%" }}>
                  <FormControl size="small" fullWidth error={!!errors.city}>
                    <InputLabel>Parent City</InputLabel>
                    <Select
                      {...field}
                      label="Parent City"
                      disabled={isPending}
                    >
                      <MenuItem value="" disabled>Select City</MenuItem>
                      {citiesList.map((city) => (
                        <MenuItem key={city._id} value={city._id}>
                          {city.name}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.city && <FormHelperText>{errors.city.message}</FormHelperText>}
                  </FormControl>
                  <Tooltip title="Add New City" arrow>
                    <IconButton
                      color="primary"
                      onClick={() => setCityDialogOpen(true)}
                      disabled={isPending}
                      sx={{ border: 1, borderColor: "grey.300", borderRadius: 1.5, p: 0.8 }}
                    >
                      <AddIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Stack>
              )}
            />

            {/* Locality Name */}
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Locality Name"
                  placeholder="e.g. Sector 19"
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  fullWidth
                  size="small"
                  disabled={isPending}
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
                  label="Slug URL"
                  placeholder="e.g. sector-19"
                  error={!!errors.slug}
                  helperText={errors.slug?.message || (isEditing ? "Changing slug affects existing website paths." : "")}
                  fullWidth
                  size="small"
                  disabled={true}
                />
              )}
            />

            {/* Status Switch */}
            <Controller
              name="active"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                      disabled={isPending}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="body2" fontWeight="bold">Active Status</Typography>
                      <Typography variant="caption" color="text.secondary">Visible in website search filters</Typography>
                    </Box>
                  }
                />
              )}
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={onClose} variant="outlined" disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={isPending} loading={isPending} loadingPosition="start">
            {isEditing ? "Save Changes" : "Create"}
          </Button>
        </DialogActions>
      </form>

      {/* Dynamic inline City Creation Modal */}
      <CityDialog
        open={cityDialogOpen}
        onClose={() => setCityDialogOpen(false)}
      />
    </Dialog>
  );
}
