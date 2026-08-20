"use client";

import React, { useEffect, useState } from "react";
import {
  Drawer, Button, TextField, Switch, FormControlLabel, Stack, Typography,
  FormControl, InputLabel, Select, MenuItem, Box, IconButton,
  Divider, Alert, FormHelperText, Chip, Tooltip, Checkbox, Tabs, Tab,
  Autocomplete
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useProjects } from "@/hooks/useProjects";
import { useCities } from "@/hooks/useCities";
import { useLocalities } from "@/hooks/useLocalities";
import CityDialog from "../../cities/components/CityDialog";
import LocalityDialog from "../../localities/components/LocalityDialog";
import RTEFieldGlobal from "@/components/shared/RTEFieldGlobal";
import toast from "react-hot-toast";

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

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`project-tabpanel-${index}`}
      aria-labelledby={`project-tab-${index}`}
      style={{ display: value === index ? "block" : "none" }}
      {...other}
    >
      {value === index && (
        <Box sx={{ py: 1 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

export default function ProjectDrawer({ open, onClose, editingProject = null }) {
  const isEditing = !!editingProject;
  const { createProject, updateProject } = useProjects();
  const { citiesQuery } = useCities();
  const { localitiesQuery } = useLocalities();

  const [cityDialogOpen, setCityDialogOpen] = useState(false);
  const [localityDialogOpen, setLocalityDialogOpen] = useState(false);

  // Tab state
  const [tabValue, setTabValue] = useState(0);

  // Gallery items state
  const [galleryItems, setGalleryItems] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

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

  // Fetch localities dynamically based on selected city in drawer
  const localitiesDataQuery = localitiesQuery({ city: cityValue, active: "true", page: 1, limit: 100 });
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
      setGalleryItems(
        (editingProject.images || []).map((url, idx) => ({
          id: `existing-${idx}-${Date.now()}`,
          url,
          file: null,
          preview: url,
          isNew: false
        }))
      );
    } else {
      reset({
        name: "", slug: "", developer: "", city: "", locality: "",
        constructionStatus: "Ready to Move", active: true, description: "",
        amenities: [], images: []
      });
      setGalleryItems([]);
    }
    setTabValue(0);
  }, [editingProject, reset]);

  const handleAddGalleryImages = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      const newItems = files.map((file) => ({
        id: `new-${Date.now()}-${Math.random()}`,
        url: "",
        file,
        preview: URL.createObjectURL(file),
        isNew: true
      }));
      setGalleryItems((prev) => [...prev, ...newItems]);
    }
  };

  const handleRemoveGalleryItem = (id) => {
    setGalleryItems((prev) => prev.filter((item) => item.id !== id));
  };

  const onSubmit = async (values) => {
    let finalValues = { ...values };

    const newFilesToUpload = galleryItems.filter((item) => item.isNew && item.file);

    if (newFilesToUpload.length > 0 || galleryItems.length !== (editingProject?.images?.length || 0)) {
      setIsUploading(true);
      const toastId = toast.loading("Uploading new gallery images...");
      try {
        const uploadedUrls = [];
        for (const item of galleryItems) {
          if (item.isNew && item.file) {
            const formData = new FormData();
            formData.append("file", item.file);
            formData.append("type", "projects");

            const res = await fetch("/api/r2-presign-put", {
              method: "POST",
              body: formData,
            });
            if (!res.ok) throw new Error(`Failed to upload ${item.file.name}`);
            const data = await res.json();
            uploadedUrls.push(data.publicUrl);
          } else {
            uploadedUrls.push(item.url);
          }
        }
        finalValues.images = uploadedUrls;
        toast.success("Images uploaded successfully", { id: toastId });
      } catch (error) {
        console.error(error);
        toast.error(error.message || "Images upload failed", { id: toastId });
        setIsUploading(false);
        return;
      } finally {
        setIsUploading(false);
      }
    } else {
      finalValues.images = galleryItems.map((i) => i.url);
    }

    if (isEditing) {
      updateProject.mutate({ id: editingProject._id, data: finalValues }, { onSuccess: onClose });
    } else {
      createProject.mutate(finalValues, { onSuccess: onClose });
    }
  };

  const isPending = createProject.isPending || updateProject.isPending || isUploading;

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

      {/* TABS SELECTOR */}
      <Box sx={{ borderBottom: 1, borderColor: "divider", px: 3 }}>
        <Tabs value={tabValue} onChange={(e, val) => setTabValue(val)} aria-label="project details tabs">
          <Tab label="Basic Details" />
          <Tab label="Images Gallery" />
          <Tab label="Brief Details" />
        </Tabs>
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

          {/* TAB 1: BASIC DETAILS */}
          <CustomTabPanel value={tabValue} index={0}>
            <Stack spacing={3}>
              {/* Row 1: City & Locality */}
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <Controller
                  name="city"
                  control={control}
                  render={({ field }) => {
                    const selectedCity = citiesList.find((c) => c._id === field.value) || null;
                    return (
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ width: "100%" }}>
                        <Autocomplete
                          options={citiesList}
                          getOptionLabel={(option) => option.name || ""}
                          value={selectedCity}
                          isOptionEqualToValue={(option, value) => option._id === value._id}
                          onChange={(event, newValue) => {
                            field.onChange(newValue ? newValue._id : "");
                            setValue("locality", "");
                          }}
                          disabled={isPending}
                          fullWidth
                          size="small"
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="City"
                              error={!!errors.city}
                              helperText={errors.city?.message}
                            />
                          )}
                        />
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
                    );
                  }}
                />

                <Controller
                  name="locality"
                  control={control}
                  render={({ field }) => {
                    const selectedLocality = localitiesList.find((loc) => loc._id === field.value) || null;
                    return (
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ width: "100%" }}>
                        <Autocomplete
                          options={localitiesList}
                          getOptionLabel={(option) => option.name || ""}
                          value={selectedLocality}
                          isOptionEqualToValue={(option, value) => option._id === value._id}
                          onChange={(event, newValue) => {
                            field.onChange(newValue ? newValue._id : "");
                          }}
                          disabled={!cityValue || isPending}
                          fullWidth
                          size="small"
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Locality"
                              error={!!errors.locality}
                              helperText={errors.locality?.message}
                            />
                          )}
                        />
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
                    );
                  }}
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
          </CustomTabPanel>

          {/* TAB 2: IMAGES GALLERY */}
          <CustomTabPanel value={tabValue} index={1}>
            <Box>
              <input
                id="gallery-image-input"
                type="file"
                multiple
                hidden
                accept="image/*"
                onChange={handleAddGalleryImages}
                disabled={isPending}
              />
              <label htmlFor="gallery-image-input">
                <Box
                  sx={{
                    border: "2px dashed",
                    borderColor: "divider",
                    borderRadius: 2,
                    p: 4,
                    textAlign: "center",
                    cursor: "pointer",
                    backgroundColor: "action.hover",
                    transition: "all 0.2s",
                    "&:hover": { borderColor: "primary.main", backgroundColor: "action.selected" },
                    mb: 3
                  }}
                >
                  <CloudUploadIcon sx={{ fontSize: 40, color: "text.secondary", mb: 1 }} />
                  <Typography variant="body1" fontWeight={500}>Click to select images</Typography>
                  <Typography variant="caption" color="text.secondary">Supports JPEG, PNG, WEBP (Multiple allowed)</Typography>
                </Box>
              </label>

              {galleryItems.length > 0 ? (
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 2 }}>
                  {galleryItems.map((item) => (
                    <Box
                      key={item.id}
                      sx={{
                        position: "relative",
                        pt: "100%",
                        borderRadius: 2,
                        overflow: "hidden",
                        border: "1px solid",
                        borderColor: "divider",
                        backgroundColor: "background.default"
                      }}
                    >
                      <img
                        src={item.preview}
                        alt="Preview"
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: "100%",
                          objectFit: "cover"
                        }}
                      />
                      {item.isNew && (
                        <Chip
                          label="New"
                          color="primary"
                          size="small"
                          sx={{
                            position: "absolute",
                            top: 4,
                            left: 4,
                            height: 16,
                            fontSize: "0.65rem"
                          }}
                        />
                      )}
                      <IconButton
                        size="small"
                        onClick={() => handleRemoveGalleryItem(item.id)}
                        disabled={isPending}
                        sx={{
                          position: "absolute",
                          top: 4,
                          right: 4,
                          backgroundColor: "rgba(0,0,0,0.6)",
                          color: "white",
                          p: 0.5,
                          "&:hover": { backgroundColor: "rgba(0,0,0,0.8)" }
                        }}
                      >
                        <CloseIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                  <Typography variant="body2">No images uploaded yet.</Typography>
                </Box>
              )}
            </Box>
          </CustomTabPanel>

          {/* TAB 3: BRIEF DETAILS */}
          <CustomTabPanel value={tabValue} index={2}>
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
          </CustomTabPanel>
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
