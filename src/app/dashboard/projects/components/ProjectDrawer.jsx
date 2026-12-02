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
import AmenitiesSection from "@/components/shared/AmenitiesSection";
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
  configurations: z.array(
    z.object({
      bhk: z.coerce.number().min(1),
      sizes: z.array(
        z.object({
          areaValue: z.coerce.number().min(1),
          areaUnit: z.enum(["Sq-Ft", "Sq-Yd", "Sq-Mt", "Gaj", "Acre"]).default("Sq-Ft"),
          price: z.coerce.number().min(0).default(0),
          tokenAmount: z.coerce.number().min(0).default(0),
          bathrooms: z.union([z.coerce.number().min(0), z.literal(""), z.null()]).optional().transform((v) => (v === "" || v === undefined ? null : v)),
          balconies: z.union([z.coerce.number().min(0), z.literal(""), z.null()]).optional().transform((v) => (v === "" || v === undefined ? null : v)),
          floor: z.union([z.coerce.number().min(0), z.literal(""), z.null()]).optional().transform((v) => (v === "" || v === undefined ? null : v)),
          furnishingStatus: z.string().optional().default(""),
          facing: z.string().optional().default(""),
          parking: z.coerce.number().min(0).optional().default(0),
        })
      ).default([]),
    })
  ).default([]),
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

export default function ProjectDrawer({ open, onClose, editingProject = null, onCreated = null }) {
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

  // Configuration builder local inputs
  const [newBhk, setNewBhk] = useState("");
  const [sizeInputs, setSizeInputs] = useState({}); // { [bhk]: { areaValue: "", areaUnit: "Sq-Ft" } }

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
      amenities: [], configurations: [], images: []
    },
  });

  const nameValue = watch("name");
  const cityValue = watch("city");
  const amenitiesValue = watch("amenities") || [];
  const configurationsValue = watch("configurations") || [];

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
        configurations: editingProject.configurations || [],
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
        amenities: [], configurations: [], images: []
      });
      setGalleryItems([]);
    }
    setNewBhk("");
    setSizeInputs({});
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
      createProject.mutate(finalValues, {
        onSuccess: (res) => {
          const created = res?.data?.data || res?.data;
          if (onCreated && created) onCreated(created);
          onClose();
        }
      });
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

              {/* Project Configurations (BHK & Sizes) */}
              <Box sx={{ p: 2, border: "1px solid", borderColor: "divider", borderRadius: 2, bgcolor: "background.default" }}>
                <Typography variant="body2" fontWeight="bold" sx={{ mb: 0.5 }}>
                  Available Configurations (BHK &amp; Sizes)
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
                  Add BHK types (e.g. 2, 3, 4) and their available area sizes so they can be quickly selected when posting a property.
                </Typography>

                {/* Add BHK Row */}
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                  <TextField
                    label="Add BHK (e.g. 2)"
                    type="number"
                    size="small"
                    value={newBhk}
                    onChange={(e) => setNewBhk(e.target.value)}
                    slotProps={{ htmlInput: { min: 1 } }}
                    sx={{ width: 170, bgcolor: "background.paper" }}
                    disabled={isPending}
                  />
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<AddIcon />}
                    disabled={isPending || !newBhk || Number(newBhk) < 1}
                    onClick={() => {
                      const bhkNum = Number(newBhk);
                      if (configurationsValue.some((c) => Number(c.bhk) === bhkNum)) {
                        toast.error(`${bhkNum} BHK already added`);
                        return;
                      }
                      setValue("configurations", [...configurationsValue, { bhk: bhkNum, sizes: [] }], { shouldDirty: true });
                      setNewBhk("");
                    }}
                    sx={{ height: 40, textTransform: "none", fontWeight: 700 }}
                  >
                    Add BHK
                  </Button>
                </Stack>

                {/* Configurations List */}
                {configurationsValue.length > 0 && (
                  <Stack spacing={2}>
                    {configurationsValue.map((cfg) => {
                      const draft = sizeInputs[cfg.bhk] || {
                        areaValue: "",
                        areaUnit: "Sq-Ft",
                        price: "",
                        tokenAmount: "",
                        bathrooms: "",
                        balconies: "",
                        floor: "",
                        furnishingStatus: "",
                        facing: "",
                        parking: "",
                      };
                      return (
                        <Box
                          key={cfg.bhk}
                          sx={{ p: 2, borderRadius: 2, border: "1px solid", borderColor: "divider", bgcolor: "background.paper" }}
                        >
                          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                            <Typography variant="subtitle2" fontWeight="bold">
                              {cfg.bhk} BHK ({cfg.sizes?.length || 0} {cfg.sizes?.length === 1 ? "size" : "sizes"})
                            </Typography>
                            <Button
                              size="small"
                              color="error"
                              onClick={() => {
                                setValue(
                                  "configurations",
                                  configurationsValue.filter((c) => Number(c.bhk) !== Number(cfg.bhk)),
                                  { shouldDirty: true }
                                );
                              }}
                              disabled={isPending}
                              sx={{ textTransform: "none", fontSize: 12 }}
                            >
                              Remove BHK
                            </Button>
                          </Stack>

                          {/* Existing Sizes Chips */}
                          {cfg.sizes?.length > 0 && (
                            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 1.5 }}>
                              {cfg.sizes.map((sz, sIdx) => {
                                const priceTag = sz.price > 0 ? ` · ₹${Number(sz.price).toLocaleString("en-IN")}` : "";
                                const tokenTag = sz.tokenAmount > 0 ? ` · Token ₹${Number(sz.tokenAmount).toLocaleString("en-IN")}` : "";
                                const bathTag = sz.bathrooms !== null && sz.bathrooms !== undefined && sz.bathrooms !== "" ? ` · ${sz.bathrooms} Bath` : "";
                                const balcTag = sz.balconies !== null && sz.balconies !== undefined && sz.balconies !== "" ? ` · ${sz.balconies} Balc` : "";
                                const furnTag = sz.furnishingStatus ? ` · ${sz.furnishingStatus}` : "";
                                return (
                                  <Chip
                                    key={sIdx}
                                    label={`${sz.areaValue} ${sz.areaUnit}${priceTag}${tokenTag}${bathTag}${balcTag}${furnTag}`}
                                    size="small"
                                    onDelete={() => {
                                      const updated = configurationsValue.map((c) =>
                                        Number(c.bhk) === Number(cfg.bhk)
                                          ? { ...c, sizes: c.sizes.filter((_, idx) => idx !== sIdx) }
                                          : c
                                      );
                                      setValue("configurations", updated, { shouldDirty: true });
                                    }}
                                  />
                                );
                              })}
                            </Box>
                          )}

                          {/* Add Size to this BHK */}
                          <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ sm: "center" }} flexWrap="wrap" useFlexGap>
                            <TextField
                              label="Area Size"
                              type="number"
                              size="small"
                              placeholder="e.g. 1250"
                              value={draft.areaValue}
                              onChange={(e) =>
                                setSizeInputs((prev) => ({
                                  ...prev,
                                  [cfg.bhk]: { ...draft, areaValue: e.target.value }
                                }))
                              }
                              slotProps={{ htmlInput: { min: 1 } }}
                              sx={{ width: { xs: "100%", sm: 120 } }}
                              disabled={isPending}
                            />
                            <FormControl size="small" sx={{ width: { xs: "100%", sm: 105 } }}>
                              <InputLabel>Unit</InputLabel>
                              <Select
                                label="Unit"
                                value={draft.areaUnit}
                                onChange={(e) =>
                                  setSizeInputs((prev) => ({
                                    ...prev,
                                    [cfg.bhk]: { ...draft, areaUnit: e.target.value }
                                  }))
                                }
                              >
                                {["Sq-Ft", "Sq-Yd", "Sq-Mt", "Gaj", "Acre"].map((u) => (
                                  <MenuItem key={u} value={u}>{u}</MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                            <TextField
                              label="Price (₹)"
                              type="number"
                              size="small"
                              placeholder="e.g. 7500000"
                              value={draft.price ?? ""}
                              onChange={(e) =>
                                setSizeInputs((prev) => ({
                                  ...prev,
                                  [cfg.bhk]: { ...draft, price: e.target.value }
                                }))
                              }
                              slotProps={{ htmlInput: { min: 0 } }}
                              sx={{ width: { xs: "100%", sm: 135 } }}
                              disabled={isPending}
                            />
                            <TextField
                              label="Token (₹)"
                              type="number"
                              size="small"
                              placeholder="e.g. 10000"
                              value={draft.tokenAmount ?? ""}
                              onChange={(e) =>
                                setSizeInputs((prev) => ({
                                  ...prev,
                                  [cfg.bhk]: { ...draft, tokenAmount: e.target.value }
                                }))
                              }
                              slotProps={{ htmlInput: { min: 0 } }}
                              sx={{ width: { xs: "100%", sm: 120 } }}
                              disabled={isPending}
                            />
                            <TextField
                              label="Bathrooms"
                              type="number"
                              size="small"
                              placeholder="e.g. 2"
                              value={draft.bathrooms ?? ""}
                              onChange={(e) =>
                                setSizeInputs((prev) => ({
                                  ...prev,
                                  [cfg.bhk]: { ...draft, bathrooms: e.target.value }
                                }))
                              }
                              slotProps={{ htmlInput: { min: 0 } }}
                              sx={{ width: { xs: "100%", sm: 100 } }}
                              disabled={isPending}
                            />
                            <TextField
                              label="Balconies"
                              type="number"
                              size="small"
                              placeholder="e.g. 2"
                              value={draft.balconies ?? ""}
                              onChange={(e) =>
                                setSizeInputs((prev) => ({
                                  ...prev,
                                  [cfg.bhk]: { ...draft, balconies: e.target.value }
                                }))
                              }
                              slotProps={{ htmlInput: { min: 0 } }}
                              sx={{ width: { xs: "100%", sm: 100 } }}
                              disabled={isPending}
                            />
                            <TextField
                              label="Floor"
                              type="number"
                              size="small"
                              placeholder="e.g. 4"
                              value={draft.floor ?? ""}
                              onChange={(e) =>
                                setSizeInputs((prev) => ({
                                  ...prev,
                                  [cfg.bhk]: { ...draft, floor: e.target.value }
                                }))
                              }
                              slotProps={{ htmlInput: { min: 0 } }}
                              sx={{ width: { xs: "100%", sm: 90 } }}
                              disabled={isPending}
                            />
                            <FormControl size="small" sx={{ width: { xs: "100%", sm: 145 } }}>
                              <InputLabel>Furnishing</InputLabel>
                              <Select
                                label="Furnishing"
                                value={draft.furnishingStatus ?? ""}
                                onChange={(e) =>
                                  setSizeInputs((prev) => ({
                                    ...prev,
                                    [cfg.bhk]: { ...draft, furnishingStatus: e.target.value }
                                  }))
                                }
                              >
                                <MenuItem value="">None</MenuItem>
                                <MenuItem value="Unfurnished">Unfurnished</MenuItem>
                                <MenuItem value="Semi-Furnished">Semi-Furnished</MenuItem>
                                <MenuItem value="Fully-Furnished">Fully-Furnished</MenuItem>
                              </Select>
                            </FormControl>
                            <TextField
                              label="Facing"
                              size="small"
                              placeholder="e.g. East"
                              value={draft.facing ?? ""}
                              onChange={(e) =>
                                setSizeInputs((prev) => ({
                                  ...prev,
                                  [cfg.bhk]: { ...draft, facing: e.target.value }
                                }))
                              }
                              sx={{ width: { xs: "100%", sm: 110 } }}
                              disabled={isPending}
                            />
                            <TextField
                              label="Parking"
                              type="number"
                              size="small"
                              placeholder="e.g. 1"
                              value={draft.parking ?? ""}
                              onChange={(e) =>
                                setSizeInputs((prev) => ({
                                  ...prev,
                                  [cfg.bhk]: { ...draft, parking: e.target.value }
                                }))
                              }
                              slotProps={{ htmlInput: { min: 0 } }}
                              sx={{ width: { xs: "100%", sm: 95 } }}
                              disabled={isPending}
                            />
                            <Button
                              variant="contained"
                              size="small"
                              disabled={isPending || !draft.areaValue || Number(draft.areaValue) <= 0}
                              onClick={() => {
                                const areaNum = Number(draft.areaValue);
                                const priceNum = Number(draft.price) || 0;
                                const tokenNum = Number(draft.tokenAmount) || 0;
                                const updated = configurationsValue.map((c) =>
                                  Number(c.bhk) === Number(cfg.bhk)
                                    ? {
                                        ...c,
                                        sizes: [
                                          ...(c.sizes || []),
                                          {
                                            areaValue: areaNum,
                                            areaUnit: draft.areaUnit,
                                            price: priceNum,
                                            tokenAmount: tokenNum,
                                            bathrooms: draft.bathrooms !== "" ? Number(draft.bathrooms) : null,
                                            balconies: draft.balconies !== "" ? Number(draft.balconies) : null,
                                            floor: draft.floor !== "" ? Number(draft.floor) : null,
                                            furnishingStatus: draft.furnishingStatus || "",
                                            facing: (draft.facing || "").trim(),
                                            parking: draft.parking !== "" ? Number(draft.parking) : 0,
                                          },
                                        ],
                                      }
                                    : c
                                );
                                setValue("configurations", updated, { shouldDirty: true });
                                setSizeInputs((prev) => ({
                                  ...prev,
                                  [cfg.bhk]: {
                                    areaValue: "",
                                    areaUnit: draft.areaUnit,
                                    price: "",
                                    tokenAmount: "",
                                    bathrooms: "",
                                    balconies: "",
                                    floor: "",
                                    furnishingStatus: "",
                                    facing: "",
                                    parking: "",
                                  }
                                }));
                              }}
                              sx={{ height: 40, textTransform: "none", fontWeight: 700 }}
                            >
                              + Add Size
                            </Button>
                          </Stack>
                        </Box>
                      );
                    })}
                  </Stack>
                )}
              </Box>

              {/* Amenities */}
              <AmenitiesSection
                predefinedAmenities={PREDEFINED_AMENITIES}
                amenitiesValue={amenitiesValue}
                onChange={(nextAmenities) =>
                  setValue("amenities", nextAmenities, { shouldDirty: true })
                }
                disabled={isPending}
              />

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
