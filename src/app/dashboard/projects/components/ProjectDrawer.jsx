"use client";

import React, { useEffect, useState } from "react";
import {
  Drawer, Button, TextField, Switch, FormControlLabel, Stack, Typography,
  FormControl, InputLabel, Select, MenuItem, Box, IconButton,
  Divider, Alert, FormHelperText, Chip, Tooltip, Checkbox
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useProjects } from "@/hooks/useProjects";
import { useCities } from "@/hooks/useCities";
import { useLocalities } from "@/hooks/useLocalities";
import CityDialog from "../../cities/components/CityDialog";
import LocalityDialog from "../../localities/components/LocalityDialog";
import RTEFieldGlobal from "@/components/shared/RTEFieldGlobal";

const projectSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  slug: z
    .string()
    .min(3, "Slug must be at least 3 characters")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  developer: z.string().optional().or(z.literal("")),
  city: z.string().min(1, "City selection is required"),
  locality: z.string().min(1, "Locality selection is required"),
  constructionStatus: z.enum(["Ready to Move", "Under Construction"]),
  active: z.boolean().default(true),
  description: z.string().default(""),
  amenities: z.array(z.string()).default([]),
  images: z.array(z.string()).default([]),
});

const PREDEFINED_AMENITIES = [
  "Swimming Pool",
  "Gym",
  "Badminton Court",
  "Clubhouse",
  "Security 24/7",
  "Power Backup",
  "Lift",
  "Park",
  "Kids Play Area",
  "Visitor Parking",
  "Intercom",
  "Rain Water Harvesting"
];

export default function ProjectDrawer({ open, onClose, editingProject = null }) {
  const isEditing = !!editingProject;
  const { createProject, updateProject } = useProjects();
  const { citiesQuery } = useCities();
  const { localitiesQuery } = useLocalities();

  const [cityDialogOpen, setCityDialogOpen] = useState(false);
  const [localityDialogOpen, setLocalityDialogOpen] = useState(false);
  const [newImage, setNewImage] = useState("");

  const citiesDataQuery = citiesQuery({ page: 1, limit: 50, active: "true" });
  const citiesList = citiesDataQuery?.data?.data?.data?.cities || [];

  const {
    control, handleSubmit, reset, setValue, watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: "", slug: "", developer: "", city: "", locality: "",
      constructionStatus: "Ready to Move", active: true, description: "",
      amenities: [], images: []
    },
  });

  const nameValue = watch("name");
  const cityValue = watch("city");
  const amenitiesValue = watch("amenities") || [];
  const imagesValue = watch("images") || [];

  // Fetch localities dynamically based on selected city in drawer
  const localitiesDataQuery = localitiesQuery({ city: cityValue, active: "true" });
  const localitiesList = localitiesDataQuery?.data?.data?.data?.localities || localitiesDataQuery?.data?.data || [];

  // Auto-generate slug from name
  useEffect(() => {
    if (nameValue) {
      const generated = nameValue
        .toLowerCase().trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-");
      setValue("slug", generated, { shouldValidate: true });
    }
  }, [nameValue, setValue]);

  // Populate fields when editing
  useEffect(() => {
    if (editingProject) {
      reset({
        name: editingProject.name || "",
        slug: editingProject.slug || "",
        developer: editingProject.developer || "",
        city: editingProject.city?._id || editingProject.city || "",
        locality: editingProject.locality?._id || editingProject.locality || "",
        constructionStatus: editingProject.constructionStatus || "Ready to Move",
        active: editingProject.active ?? true,
        description: editingProject.description || "",
        amenities: editingProject.amenities || [],
        images: editingProject.images || []
      });
    } else {
      reset({
        name: "", slug: "", developer: "", city: "", locality: "",
        constructionStatus: "Ready to Move", active: true, description: "",
        amenities: [], images: []
      });
    }
  }, [editingProject, reset]);

  const handleAddImage = () => {
    const trimmed = newImage.trim();
    if (trimmed && !imagesValue.includes(trimmed)) {
      setValue("images", [...imagesValue, trimmed], { shouldDirty: true });
      setNewImage("");
    }
  };

  const handleRemoveImage = (url) => {
    setValue("images", imagesValue.filter((i) => i !== url), { shouldDirty: true });
  };

  const onSubmit = async (values) => {
    if (isEditing) {
      updateProject.mutate({ id: editingProject._id, data: values }, { onSuccess: onClose });
    } else {
      createProject.mutate(values, { onSuccess: onClose });
    }
  };

  const isPending = createProject.isPending || updateProject.isPending;

  const apiErrorMsg =
    createProject.error?.response?.data?.message ||
    createProject.error?.message ||
    updateProject.error?.response?.data?.message ||
    updateProject.error?.message ||
    "";

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: 750 },
          p: 0,
          display: "flex",
          flexDirection: "column",
          height: "100%"
        }
      }}
    >
      {/* FIXED HEADER */}
      <Box sx={{ px: 3, py: 2, borderBottom: 1, borderColor: "divider" }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h5" fontWeight="bold">
            {isEditing ? "Edit Project Details" : "Add Project"}
          </Typography>
          <IconButton onClick={onClose} size="small" disabled={isPending}>
            <CloseIcon />
          </IconButton>
        </Stack>
      </Box>

      {/* SCROLLABLE FORM BODY */}
      <Box sx={{ p: 3, flex: 1, overflowY: "auto" }}>
        <form id="project-drawer-form" onSubmit={handleSubmit(onSubmit)}>
          {apiErrorMsg && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => {
              if (createProject.reset) createProject.reset();
              if (updateProject.reset) updateProject.reset();
            }}>
              {apiErrorMsg}
            </Alert>
          )}

          <Stack spacing={3}>

            {/* Row 1: City & Locality */}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Controller
                name="city"
                control={control}
                render={({ field }) => (
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ width: "100%" }}>
                    <FormControl size="small" fullWidth error={!!errors.city}>
                      <InputLabel>City</InputLabel>
                      <Select {...field} label="City" disabled={isPending} onChange={(e) => {
                        field.onChange(e.target.value);
                        setValue("locality", "");
                      }}>
                        <MenuItem value="" disabled>Select City</MenuItem>
                        {citiesList.map((c) => (
                          <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>
                        ))}
                      </Select>
                      {errors.city && <FormHelperText>{errors.city.message}</FormHelperText>}
                    </FormControl>
                    <Tooltip title="Quick Add City" arrow>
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

              <Controller
                name="locality"
                control={control}
                render={({ field }) => (
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ width: "100%" }}>
                    <FormControl size="small" fullWidth error={!!errors.locality} disabled={!cityValue || isPending}>
                      <InputLabel>Locality</InputLabel>
                      <Select {...field} label="Locality">
                        <MenuItem value="" disabled>Select Locality</MenuItem>
                        {localitiesList.map((loc) => (
                          <MenuItem key={loc._id} value={loc._id}>{loc.name}</MenuItem>
                        ))}
                      </Select>
                      {errors.locality && <FormHelperText>{errors.locality.message}</FormHelperText>}
                    </FormControl>
                    <Tooltip title="Quick Add Locality" arrow>
                      <IconButton
                        color="primary"
                        onClick={() => setLocalityDialogOpen(true)}
                        disabled={!cityValue || isPending}
                        sx={{ border: 1, borderColor: "grey.300", borderRadius: 1.5, p: 0.8 }}
                      >
                        <AddIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                )}
              />
            </Stack>

            {/* Row 2: Name & Developer */}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Project Name"
                    placeholder="e.g. Godrej Woods"
                    size="small"
                    fullWidth
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    disabled={isPending}
                  />
                )}
              />

              <Controller
                name="developer"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Developer Name"
                    placeholder="e.g. Godrej Properties"
                    size="small"
                    fullWidth
                    disabled={isPending}
                  />
                )}
              />
            </Stack>

            {/* Row 3: Slug & Construction Status */}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Controller
                name="slug"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Slug URL"
                    size="small"
                    fullWidth
                    error={!!errors.slug}
                    helperText={errors.slug?.message}
                    disabled={true}
                  />
                )}
              />

              <Controller
                name="constructionStatus"
                control={control}
                render={({ field }) => (
                  <FormControl size="small" fullWidth disabled={isPending}>
                    <InputLabel>Construction Status</InputLabel>
                    <Select {...field} label="Construction Status">
                      <MenuItem value="Ready to Move">Ready to Move</MenuItem>
                      <MenuItem value="Under Construction">Under Construction</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
            </Stack>

            {/* Amenities Checkboxes */}
            <Stack spacing={1}>
              <Typography variant="body2" fontWeight="bold">Amenities</Typography>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1">
                {PREDEFINED_AMENITIES.map((amenity) => {
                  const isChecked = amenitiesValue.includes(amenity);
                  return (
                    <FormControlLabel
                      key={amenity}
                      control={
                        <Checkbox
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setValue("amenities", [...amenitiesValue, amenity], { shouldDirty: true });
                            } else {
                              setValue("amenities", amenitiesValue.filter((a) => a !== amenity), { shouldDirty: true });
                            }
                          }}
                          disabled={isPending}
                          size="small"
                        />
                      }
                      label={<Typography variant="body2">{amenity}</Typography>}
                    />
                  );
                })}
              </div>
            </Stack>

            {/* Image URLs builder */}
            <Stack spacing={1}>
              <Typography variant="body2" fontWeight="bold">Project Images</Typography>
              <Stack direction="row" spacing={1}>
                <TextField
                  label="Image URL link"
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                  size="small"
                  fullWidth
                  disabled={isPending}
                />
                <Button variant="outlined" onClick={handleAddImage} disabled={isPending}>
                  <AddIcon />
                </Button>
              </Stack>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                {imagesValue.map((img) => (
                  <Chip
                    key={img}
                    label={img.length > 25 ? `${img.substring(0, 25)}...` : img}
                    onDelete={() => handleRemoveImage(img)}
                    size="small"
                  />
                ))}
              </Stack>
            </Stack>

            {/* Description (RTE) */}
            <Box>
              <Typography variant="body2" fontWeight="bold" sx={{ mb: 1 }}>
                Description details
              </Typography>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <RTEFieldGlobal
                    name="description"
                    content={field.value}
                    setValue={setValue}
                  />
                )}
              />
            </Box>

            {/* Active Visibility */}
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
                      <Typography variant="body2" fontWeight="bold">Active Visibility</Typography>
                      <Typography variant="caption" color="text.secondary">Visible in customer results</Typography>
                    </Box>
                  }
                />
              )}
            />

          </Stack>
        </form>
      </Box>

      {/* FIXED FOOTER */}
      <Box sx={{ p: 3, borderTop: 1, borderColor: "divider", bgcolor: "background.paper" }}>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            onClick={onClose}
            fullWidth
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="project-drawer-form"
            variant="contained"
            fullWidth
            disabled={isPending}
            sx={{ bgcolor: "black", "&:hover": { bgcolor: "zinc-900" } }}
            loading={isPending}
            loadingPosition="start"
          >
            {isPending ? "Saving..." : isEditing ? "Save Changes" : "Create"}
          </Button>
        </Stack>
      </Box>

      {/* Inline Modal dialog triggers */}
      <CityDialog
        open={cityDialogOpen}
        onClose={() => setCityDialogOpen(false)}
      />

      <LocalityDialog
        open={localityDialogOpen}
        onClose={() => setLocalityDialogOpen(false)}
        editingLocality={cityValue ? { city: cityValue } : null}
      />
    </Drawer>
  );
}
