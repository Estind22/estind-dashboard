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
import { useProperties } from "@/hooks/useProperties";
import { useCities } from "@/hooks/useCities";
import { useLocalities } from "@/hooks/useLocalities";
import { useProjects } from "@/hooks/useProjects";
import { useStaffs } from "@/hooks/useStaffs";
import CityDialog from "../../cities/components/CityDialog";
import LocalityDialog from "../../localities/components/LocalityDialog";
import ProjectDrawer from "../../projects/components/ProjectDrawer";
import RTEFieldGlobal from "@/components/shared/RTEFieldGlobal";
import AmenitiesSection from "@/components/shared/AmenitiesSection";
import toast from "react-hot-toast";

const propertySchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  slug: z
    .string()
    .min(3, "Slug must be at least 3 characters")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  city: z.string().min(1, "City selection is required"),
  locality: z.string().min(1, "Locality selection is required"),
  project: z.string().optional().or(z.literal("")),
  keyman: z.string().optional().or(z.literal("")),
  listingType: z.enum(["Sale", "Rent"]),
  sectorType: z.enum(["Residential", "Commercial"]),
  propertyType: z.string().min(1, "Property type selection is required"),
  price: z.coerce.number().min(0, "Price cannot be less than 0"),
  tokenAmount: z.coerce.number().min(0, "Booking amount cannot be less than 0").optional(),
  deposit: z.string().optional(),
  bhk: z.coerce.number().min(0, "BHK count cannot be less than 0").nullable().optional(),
  bathrooms: z.coerce.number().min(0, "Bathrooms count cannot be less than 0").nullable().optional(),
  balconies: z.coerce.number().min(0, "Balconies count cannot be less than 0").nullable().optional(),
  floor: z.coerce.number().min(0, "Floor cannot be less than 0").nullable().optional(),
  furnishingStatus: z.string().optional().or(z.literal("")),
  areaValue: z.coerce.number().min(1, "Area value must be positive"),
  areaUnit: z.enum(["Sq-Ft", "Sq-Yd", "Sq-Mt", "Gaj", "Acre"]),
  facing: z.string().optional().or(z.literal("")),
  parking: z.coerce.number().min(0, "Parking count cannot be less than 0").optional(),
  bookingStatus: z.enum(["Available", "Booked", "Reserved"]),
  active: z.boolean().default(true),
  description: z.string().default(""),
  amenities: z.array(z.string()).default([]),
  images: z.array(z.string()).default([]),
  status: z.enum(["Pending", "Approved", "Rejected"]).default("Approved"),
  postedBy: z.enum(["Admin", "User"]).default("Admin"),
  ownerDetails: z.object({
    name: z.string().optional().default(""),
    phone: z.string().optional().default(""),
  }).optional(),
});

const RESIDENTIAL_TYPES = ["Builder Floor", "Apartment", "PG", "Independent House", "Villa", "Penthouse", "Plot"];
const COMMERCIAL_TYPES = ["Office Space", "Warehouse", "Shop", "Coworking Space", "Showroom", "Land", "Industrial Plot"];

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
      id={`property-tabpanel-${index}`}
      aria-labelledby={`property-tab-${index}`}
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

export default function PropertyDrawer({ open, onClose, editingProperty = null }) {
  const isEditing = !!editingProperty;
  const { createProperty, updateProperty } = useProperties();
  const { citiesQuery } = useCities();
  const { localitiesQuery } = useLocalities();
  const { projectsQuery } = useProjects();

  const [cityDialogOpen, setCityDialogOpen] = useState(false);
  const [localityDialogOpen, setLocalityDialogOpen] = useState(false);
  const [projectDrawerOpen, setProjectDrawerOpen] = useState(false);

  // Tab state
  const [tabValue, setTabValue] = useState(0);

  // Gallery items state
  const [galleryItems, setGalleryItems] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const citiesDataQuery = citiesQuery({ page: 1, limit: 50, active: "true" });
  const citiesList = citiesDataQuery?.data?.data?.data?.cities || [];

  const { staffsQuery } = useStaffs();
  const keymansDataQuery = staffsQuery({ role: "keyman", limit: 100, status: "active" });
  const keymansList = keymansDataQuery?.data?.data?.data?.users || keymansDataQuery?.data?.users || [];

  const {
    control, handleSubmit, reset, setValue, watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      title: "", slug: "", city: "", locality: "", project: "", keyman: "",
      listingType: "Sale", sectorType: "Residential", propertyType: "",
      price: 0, tokenAmount: 0, deposit: "",
      bhk: null, bathrooms: null, balconies: null, floor: null, furnishingStatus: "",
      areaValue: 0, areaUnit: "Sq-Ft", facing: "", parking: 0,
      bookingStatus: "Available", active: true, description: "",
      amenities: [], images: [],
      status: "Approved", postedBy: "Admin",
      ownerDetails: { name: "", phone: "" }
    },
  });

  const titleValue = watch("title");
  const cityValue = watch("city");
  const projectValue = watch("project");
  const bhkValue = watch("bhk");
  const areaValueWatch = watch("areaValue");
  const areaUnitWatch = watch("areaUnit");
  const sectorTypeValue = watch("sectorType");
  const listingTypeValue = watch("listingType");
  const propertyTypeValue = watch("propertyType");
  const amenitiesValue = watch("amenities") || [];
  const postedByValue = watch("postedBy");
  const ownerDetailsValue = watch("ownerDetails");

  const localityValue = watch("locality");

  // Fetch localities dynamically based on selected city in drawer
  const localitiesDataQuery = localitiesQuery({ city: cityValue, active: "true", page: 1, limit: 100 });
  const localitiesList = localitiesDataQuery?.data?.data?.data?.localities || localitiesDataQuery?.data?.data || [];

  // Fetch projects dynamically based on selected city in drawer
  const projectsDataQuery = projectsQuery({ city: cityValue, active: "true", limit: 100 });
  const projectsList = projectsDataQuery?.data?.data?.data?.projects || [];

  const selectedProjectObj = projectsList.find((p) => p._id === projectValue) || null;
  const projectConfigurations = selectedProjectObj?.configurations || [];
  const selectedConfig = projectConfigurations.find((c) => Number(c.bhk) === Number(bhkValue)) || null;

  // Auto-generate clean base slug on create (avoids duplicating "-in-locality-city" already appended on website URLs)
  useEffect(() => {
    if (isEditing || !titleValue) return;

    let generated = titleValue
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    const selectedCityObj = citiesList.find((c) => c._id === cityValue);
    const selectedLocObj = localitiesList.find((l) => l._id === localityValue);

    const locToken = selectedLocObj?.slug || "";
    const cityToken = selectedCityObj?.slug || "";

    const stripPatterns = [
      /-for-(?:sale|rent)(?:-in-.*)?$/,
      locToken && cityToken ? new RegExp(`(?:-in)?-${locToken}(?:-in)?-${cityToken}$`) : null,
      locToken ? new RegExp(`(?:-in)?-${locToken}$`) : null,
      cityToken ? new RegExp(`(?:-in)?-${cityToken}$`) : null,
    ].filter(Boolean);

    for (const pattern of stripPatterns) {
      const candidate = generated.replace(pattern, "").replace(/^-|-$/g, "");
      if (candidate.length >= 4) {
        generated = candidate;
      }
    }

    setValue("slug", generated || "property", { shouldValidate: true });
  }, [titleValue, cityValue, localityValue, isEditing, citiesList, localitiesList, setValue]);

  // Set property type dynamically default choice on sector toggle
  useEffect(() => {
    if (sectorTypeValue === "Residential") {
      setValue("propertyType", RESIDENTIAL_TYPES[0]);
    } else {
      setValue("propertyType", COMMERCIAL_TYPES[0]);
    }
  }, [sectorTypeValue, setValue]);

  // Populate fields when editing
  useEffect(() => {
    if (editingProperty) {
      reset({
        title: editingProperty.title || "",
        slug: editingProperty.slug || "",
        city: editingProperty.city?._id || editingProperty.city || "",
        locality: editingProperty.locality?._id || editingProperty.locality || "",
        project: editingProperty.project?._id || editingProperty.project || "",
        keyman: editingProperty.keyman?._id || editingProperty.keyman || "",
        listingType: editingProperty.listingType || "Sale",
        sectorType: editingProperty.sectorType || "Residential",
        propertyType: editingProperty.propertyType || "",
        price: editingProperty.price || 0,
        tokenAmount: editingProperty.tokenAmount || 0,
        deposit: editingProperty.deposit || "",
        bhk: editingProperty.bhk ?? null,
        bathrooms: editingProperty.bathrooms ?? null,
        balconies: editingProperty.balconies ?? null,
        floor: editingProperty.floor ?? null,
        furnishingStatus: editingProperty.furnishingStatus || "",
        areaValue: editingProperty.areaValue || 0,
        areaUnit: editingProperty.areaUnit || "Sq-Ft",
        facing: editingProperty.facing || "",
        parking: editingProperty.parking || 0,
        bookingStatus: editingProperty.bookingStatus || "Available",
        active: editingProperty.active ?? true,
        description: editingProperty.description || "",
        amenities: editingProperty.amenities || [],
        images: editingProperty.images || [],
        status: editingProperty.status || "Approved",
        postedBy: editingProperty.postedBy || "Admin",
        ownerDetails: editingProperty.ownerDetails || { name: "", phone: "" }
      });
      setGalleryItems(
        (editingProperty.images || []).map((url, idx) => ({
          id: `existing-${idx}-${Date.now()}`,
          url,
          file: null,
          preview: url,
          isNew: false
        }))
      );
    } else {
      reset({
        title: "", slug: "", city: "", locality: "", project: "", keyman: "",
        listingType: "Sale", sectorType: "Residential", propertyType: "",
        price: 0, tokenAmount: 0, deposit: "",
        bhk: null, bathrooms: null, balconies: null, floor: null, furnishingStatus: "",
        areaValue: 0, areaUnit: "Sq-Ft", facing: "", parking: 0,
        bookingStatus: "Available", active: true, description: "",
        amenities: [], images: []
      });
      setGalleryItems([]);
    }
    setTabValue(0);
  }, [editingProperty, reset]);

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

    if (finalValues.sectorType === "Commercial") {
      finalValues.bhk = null;
      finalValues.bathrooms = null;
      finalValues.furnishingStatus = "";
    }
    if (finalValues.listingType === "Sale") {
      finalValues.deposit = "";
    }
    if (finalValues.propertyType !== "Apartment" && finalValues.propertyType !== "Builder Floor") {
      finalValues.floor = null;
    }

    const newFilesToUpload = galleryItems.filter((item) => item.isNew && item.file);

    if (newFilesToUpload.length > 0 || galleryItems.length !== (editingProperty?.images?.length || 0)) {
      setIsUploading(true);
      const toastId = toast.loading("Uploading new gallery images...");
      try {
        const uploadedUrls = [];
        for (const item of galleryItems) {
          if (item.isNew && item.file) {
            const formData = new FormData();
            formData.append("file", item.file);
            formData.append("type", "properties");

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
      updateProperty.mutate({ id: editingProperty._id, data: finalValues }, { onSuccess: onClose });
    } else {
      createProperty.mutate(finalValues, { onSuccess: onClose });
    }
  };

  const isPending = createProperty.isPending || updateProperty.isPending || isUploading;

  const apiErrorMsg =
    createProperty.error?.response?.data?.message ||
    createProperty.error?.message ||
    updateProperty.error?.response?.data?.message ||
    updateProperty.error?.message ||
    "";

  const isFloorRequired = propertyTypeValue === "Apartment" || propertyTypeValue === "Builder Floor";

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
            {isEditing ? "Edit Property details" : "Add Property Listing"}
          </Typography>
          <IconButton onClick={onClose} size="small" disabled={isPending}>
            <CloseIcon />
          </IconButton>
        </Stack>
      </Box>

      {/* TABS SELECTOR */}
      <Box sx={{ borderBottom: 1, borderColor: "divider", px: 3 }}>
        <Tabs value={tabValue} onChange={(e, val) => setTabValue(val)} aria-label="property details tabs">
          <Tab label="Basic Details" />
          <Tab label="Images Gallery" />
          <Tab label="Brief Details" />
        </Tabs>
      </Box>

      {/* SCROLLABLE FORM BODY */}
      <Box sx={{ p: 3, flex: 1, overflowY: "auto" }}>
        <form id="property-drawer-form" onSubmit={handleSubmit(onSubmit)}>
          {apiErrorMsg && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => {
              if (createProperty.reset) createProperty.reset();
              if (updateProperty.reset) updateProperty.reset();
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
                            setValue("project", "");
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

              {/* Row 2: Listing Type, Building Type, Property Type */}
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <Controller
                  name="listingType"
                  control={control}
                  render={({ field }) => (
                    <FormControl size="small" fullWidth disabled={isPending}>
                      <InputLabel>Listing Type</InputLabel>
                      <Select {...field} label="Listing Type">
                        <MenuItem value="Sale">For Sale</MenuItem>
                        <MenuItem value="Rent">For Rent</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                />

                <Controller
                  name="sectorType"
                  control={control}
                  render={({ field }) => (
                    <FormControl size="small" fullWidth disabled={isPending}>
                      <InputLabel>Building Type</InputLabel>
                      <Select {...field} label="Building Type">
                        <MenuItem value="Residential">Residential</MenuItem>
                        <MenuItem value="Commercial">Commercial</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                />

                <Controller
                  name="propertyType"
                  control={control}
                  render={({ field }) => (
                    <FormControl size="small" fullWidth error={!!errors.propertyType} disabled={isPending}>
                      <InputLabel>Property Type</InputLabel>
                      <Select {...field} label="Property Type">
                        {sectorTypeValue === "Residential"
                          ? RESIDENTIAL_TYPES.map((t) => (
                            <MenuItem key={t} value={t}>{t}</MenuItem>
                          ))
                          : COMMERCIAL_TYPES.map((t) => (
                            <MenuItem key={t} value={t}>{t}</MenuItem>
                          ))
                        }
                      </Select>
                      {errors.propertyType && <FormHelperText>{errors.propertyType.message}</FormHelperText>}
                    </FormControl>
                  )}
                />
              </Stack>

              {/* Row 3: Title & Slug */}
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <Controller
                  name="title"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Property Title"
                      placeholder="e.g. 3 BHK Luxury Apartment in Noida"
                      size="small"
                      fullWidth
                      error={!!errors.title}
                      helperText={errors.title?.message}
                      disabled={isPending}
                    />
                  )}
                />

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
              </Stack>

              {/* Associated Project + Create Project */}
              <Box>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Controller
                    name="project"
                    control={control}
                    render={({ field }) => (
                      <FormControl size="small" fullWidth disabled={!cityValue || isPending}>
                        <InputLabel>Associated Project</InputLabel>
                        <Select
                          {...field}
                          label="Associated Project"
                          onChange={(e) => {
                            const nextProjectId = e.target.value;
                            field.onChange(nextProjectId);
                            if (!editingProperty && nextProjectId) {
                              const matched = projectsList.find((p) => p._id === nextProjectId);
                              if (matched?.amenities?.length) {
                                setValue("amenities", [...matched.amenities], { shouldDirty: true });
                              }
                            }
                          }}
                        >
                          <MenuItem value="">None / Independent</MenuItem>
                          {projectsList.map((proj) => (
                            <MenuItem key={proj._id} value={proj._id}>
                              {proj.name} ({proj.developer || "Independent"})
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}
                  />
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() => setProjectDrawerOpen(true)}
                    disabled={isPending}
                    sx={{ whiteSpace: "nowrap", height: 40, flexShrink: 0 }}
                  >
                    Create Project
                  </Button>
                </Stack>

                {/* Available Project Configurations (BHK & Sizes) */}
                {selectedProjectObj && projectConfigurations.length > 0 && (
                  <Box
                    sx={{
                      mt: 1.5,
                      p: 1.5,
                      borderRadius: 1.5,
                      border: 1,
                      borderColor: "divider",
                      bgcolor: "action.hover",
                    }}
                  >
                    <Typography variant="caption" fontWeight="bold" color="text.secondary" display="block" mb={1}>
                      Project Configurations — Select BHK & Size
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      {projectConfigurations.map((cfg, idx) => {
                        const isSelectedBhk = Number(bhkValue) === Number(cfg.bhk);
                        return (
                          <Chip
                            key={`${cfg.bhk}-${idx}`}
                            label={`${cfg.bhk} BHK`}
                            size="small"
                            color={isSelectedBhk ? "primary" : "default"}
                            variant={isSelectedBhk ? "filled" : "outlined"}
                            onClick={() => {
                              setValue("bhk", cfg.bhk, { shouldDirty: true });
                              if (cfg.sizes?.length === 1) {
                                const onlySz = cfg.sizes[0];
                                setValue("areaValue", onlySz.areaValue, { shouldDirty: true });
                                setValue("areaUnit", onlySz.areaUnit || "Sq-Ft", { shouldDirty: true });
                                if (onlySz.price > 0) setValue("price", onlySz.price, { shouldDirty: true });
                                if (onlySz.tokenAmount > 0) setValue("tokenAmount", onlySz.tokenAmount, { shouldDirty: true });
                                if (onlySz.bathrooms !== null && onlySz.bathrooms !== undefined && onlySz.bathrooms !== "") {
                                  setValue("bathrooms", onlySz.bathrooms, { shouldDirty: true });
                                }
                                if (onlySz.balconies !== null && onlySz.balconies !== undefined && onlySz.balconies !== "") {
                                  setValue("balconies", onlySz.balconies, { shouldDirty: true });
                                }
                                if (onlySz.floor !== null && onlySz.floor !== undefined && onlySz.floor !== "") {
                                  setValue("floor", onlySz.floor, { shouldDirty: true });
                                }
                                if (onlySz.furnishingStatus) {
                                  setValue("furnishingStatus", onlySz.furnishingStatus, { shouldDirty: true });
                                }
                                if (onlySz.facing) {
                                  setValue("facing", onlySz.facing, { shouldDirty: true });
                                }
                                if (onlySz.parking !== null && onlySz.parking !== undefined && onlySz.parking !== "") {
                                  setValue("parking", onlySz.parking, { shouldDirty: true });
                                }
                              }
                            }}
                          />
                        );
                      })}
                    </Stack>

                    {selectedConfig?.sizes?.length > 0 && (
                      <Box sx={{ mt: 1.25 }}>
                        <Typography variant="caption" color="text.secondary" display="block" mb={0.75}>
                          Available Sizes for {selectedConfig.bhk} BHK:
                        </Typography>
                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                          {selectedConfig.sizes.map((sz, sIdx) => {
                            const isSelectedSize =
                              Number(areaValueWatch) === Number(sz.areaValue) &&
                              (areaUnitWatch || "Sq-Ft") === (sz.areaUnit || "Sq-Ft");
                            return (
                              <Chip
                                key={`${sz.areaValue}-${sz.areaUnit}-${sIdx}`}
                                label={`${sz.areaValue} ${sz.areaUnit || "Sq-Ft"}${sz.price > 0 ? ` · ₹${Number(sz.price).toLocaleString("en-IN")}` : ""}`}
                                size="small"
                                color={isSelectedSize ? "secondary" : "default"}
                                variant={isSelectedSize ? "filled" : "outlined"}
                                onClick={() => {
                                  setValue("areaValue", sz.areaValue, { shouldDirty: true });
                                  setValue("areaUnit", sz.areaUnit || "Sq-Ft", { shouldDirty: true });
                                  if (sz.price > 0) setValue("price", sz.price, { shouldDirty: true });
                                  if (sz.tokenAmount > 0) setValue("tokenAmount", sz.tokenAmount, { shouldDirty: true });
                                  if (sz.bathrooms !== null && sz.bathrooms !== undefined && sz.bathrooms !== "") {
                                    setValue("bathrooms", sz.bathrooms, { shouldDirty: true });
                                  }
                                  if (sz.balconies !== null && sz.balconies !== undefined && sz.balconies !== "") {
                                    setValue("balconies", sz.balconies, { shouldDirty: true });
                                  }
                                  if (sz.floor !== null && sz.floor !== undefined && sz.floor !== "") {
                                    setValue("floor", sz.floor, { shouldDirty: true });
                                  }
                                  if (sz.furnishingStatus) {
                                    setValue("furnishingStatus", sz.furnishingStatus, { shouldDirty: true });
                                  }
                                  if (sz.facing) {
                                    setValue("facing", sz.facing, { shouldDirty: true });
                                  }
                                  if (sz.parking !== null && sz.parking !== undefined && sz.parking !== "") {
                                    setValue("parking", sz.parking, { shouldDirty: true });
                                  }
                                }}
                              />
                            );
                          })}
                        </Stack>
                      </Box>
                    )}
                  </Box>
                )}
              </Box>

              {/* Associated Keyman */}
              <Controller
                name="keyman"
                control={control}
                render={({ field }) => (
                  <FormControl size="small" fullWidth disabled={isPending}>
                    <InputLabel>Associated Keyman</InputLabel>
                    <Select {...field} label="Associated Keyman">
                      <MenuItem value="">Unassigned / None</MenuItem>
                      {keymansList
                        .filter(k => !k.city || !cityValue || k.city?._id === cityValue || k.city === cityValue)
                        .map((k) => (
                          <MenuItem key={k._id} value={k._id}>
                            {k.name} ({k.phoneNo})
                          </MenuItem>
                        ))}
                    </Select>
                  </FormControl>
                )}
              />

              {/* Row 4: Price & Booking Status */}
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <Controller
                  name="price"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={listingTypeValue === "Rent" ? "Monthly Rent (₹)" : "Transaction Value (₹)"}
                      type="number"
                      size="small"
                      fullWidth
                      slotProps={{ htmlInput: { min: 0 } }}
                      error={!!errors.price}
                      helperText={errors.price?.message}
                      disabled={isPending}
                    />
                  )}
                />

                <Controller
                  name="bookingStatus"
                  control={control}
                  render={({ field }) => (
                    <FormControl size="small" fullWidth disabled={isPending}>
                      <InputLabel>Booking Status</InputLabel>
                      <Select {...field} label="Booking Status">
                        <MenuItem value="Available">Available</MenuItem>
                        <MenuItem value="Reserved">Reserved</MenuItem>
                        <MenuItem value="Booked">Booked</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                />
              </Stack>

              {/* Row 5: Booking Token & Security deposit (if rent) */}
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <Controller
                  name="tokenAmount"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Token Booking Amount (₹)"
                      type="number"
                      size="small"
                      fullWidth
                      slotProps={{ htmlInput: { min: 0 } }}
                      error={!!errors.tokenAmount}
                      helperText={errors.tokenAmount?.message}
                      disabled={isPending}
                    />
                  )}
                />

                {listingTypeValue === "Rent" && (
                  <Controller
                    name="deposit"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Security Deposit Details"
                        placeholder="e.g. 2 Months Rent"
                        size="small"
                        fullWidth
                        error={!!errors.deposit}
                        helperText={errors.deposit?.message}
                        disabled={isPending}
                      />
                    )}
                  />
                )}
              </Stack>

              {/* Row 6: BHK, Bathrooms, Floor, Furnishing */}
              {sectorTypeValue === "Residential" && (
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <Controller
                    name="bhk"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        value={field.value ?? ""}
                        label="BHK count"
                        type="number"
                        size="small"
                        fullWidth
                        slotProps={{ htmlInput: { min: 0 } }}
                        error={!!errors.bhk}
                        helperText={errors.bhk?.message}
                        disabled={isPending}
                      />
                    )}
                  />

                  <Controller
                    name="bathrooms"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        value={field.value ?? ""}
                        label="Bathrooms count"
                        type="number"
                        size="small"
                        fullWidth
                        slotProps={{ htmlInput: { min: 0 } }}
                        error={!!errors.bathrooms}
                        helperText={errors.bathrooms?.message}
                        disabled={isPending}
                      />
                    )}
                  />

                  <Controller
                    name="balconies"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        value={field.value ?? ""}
                        label="Balconies count"
                        type="number"
                        size="small"
                        fullWidth
                        slotProps={{ htmlInput: { min: 0 } }}
                        error={!!errors.balconies}
                        helperText={errors.balconies?.message}
                        disabled={isPending}
                      />
                    )}
                  />

                  {isFloorRequired && (
                    <Controller
                      name="floor"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          value={field.value ?? ""}
                          label="Which Floor"
                          type="number"
                          placeholder="e.g. 3"
                          size="small"
                          fullWidth
                          slotProps={{ htmlInput: { min: 0 } }}
                          error={!!errors.floor}
                          helperText={errors.floor?.message}
                          disabled={isPending}
                        />
                      )}
                    />
                  )}

                  <Controller
                    name="furnishingStatus"
                    control={control}
                    render={({ field }) => (
                      <FormControl size="small" fullWidth disabled={isPending}>
                        <InputLabel>Furnishing Status</InputLabel>
                        <Select {...field} label="Furnishing Status">
                          <MenuItem value="">Select status</MenuItem>
                          <MenuItem value="Unfurnished">Unfurnished</MenuItem>
                          <MenuItem value="Semi-Furnished">Semi-Furnished</MenuItem>
                          <MenuItem value="Fully-Furnished">Fully-Furnished</MenuItem>
                        </Select>
                      </FormControl>
                    )}
                  />
                </Stack>
              )}

              {/* Row 7: Area value, Unit, Facing, Parking */}
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <Controller
                  name="areaValue"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Area Value"
                      type="number"
                      size="small"
                      fullWidth
                      slotProps={{ htmlInput: { min: 1 } }}
                      error={!!errors.areaValue}
                      helperText={errors.areaValue?.message}
                      disabled={isPending}
                    />
                  )}
                />

                <Controller
                  name="areaUnit"
                  control={control}
                  render={({ field }) => (
                    <FormControl size="small" fullWidth disabled={isPending}>
                      <InputLabel>Area Unit</InputLabel>
                      <Select {...field} label="Area Unit">
                        <MenuItem value="Sq-Ft">Sq-Ft</MenuItem>
                        <MenuItem value="Sq-Yd">Sq-Yd</MenuItem>
                        <MenuItem value="Sq-Mt">Sq-Mt</MenuItem>
                        <MenuItem value="Gaj">Gaj</MenuItem>
                        <MenuItem value="Acre">Acre</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                />

                <Controller
                  name="facing"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Facing Direction"
                      placeholder="e.g. North-East"
                      size="small"
                      fullWidth
                      disabled={isPending}
                    />
                  )}
                />

                <Controller
                  name="parking"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Parking Spaces Count"
                      type="number"
                      size="small"
                      fullWidth
                      slotProps={{ htmlInput: { min: 0 } }}
                      disabled={isPending}
                    />
                  )}
                />
              </Stack>

              {/* Amenities */}
              <AmenitiesSection
                predefinedAmenities={PREDEFINED_AMENITIES}
                amenitiesValue={amenitiesValue}
                onChange={(nextAmenities) =>
                  setValue("amenities", nextAmenities, { shouldDirty: true })
                }
                disabled={isPending}
              />

              {/* Approval & Submission Details */}
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" fontWeight="bold">Approval & Submission Details</Typography>

              {postedByValue === "User" && (
                <Alert severity="info">
                  <strong>User Submission:</strong> Submitted by {ownerDetailsValue?.name || "Customer"} (Phone: {ownerDetailsValue?.phone || "N/A"})
                </Alert>
              )}

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <FormControl size="small" fullWidth disabled={isPending}>
                      <InputLabel>Approval Status</InputLabel>
                      <Select {...field} label="Approval Status" onChange={(e) => {
                        field.onChange(e.target.value);
                        if (e.target.value === "Approved") {
                          setValue("active", true);
                        } else {
                          setValue("active", false);
                        }
                      }}>
                        <MenuItem value="Pending">Pending</MenuItem>
                        <MenuItem value="Approved">Approved</MenuItem>
                        <MenuItem value="Rejected">Rejected</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                />
              </Stack>

              {/* Visibility Status Switch */}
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
                        <Typography variant="caption" color="text.secondary">Visible in customer listing results</Typography>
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
                Description Details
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
            form="property-drawer-form"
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

      {/* Dynamic inline City Creation Modal */}
      <CityDialog
        open={cityDialogOpen}
        onClose={() => setCityDialogOpen(false)}
      />

      {/* Dynamic inline Locality Creation Modal */}
      <LocalityDialog
        open={localityDialogOpen}
        onClose={() => setLocalityDialogOpen(false)}
        editingLocality={cityValue ? { city: cityValue } : null}
      />

      {/* Dynamic inline Project Creation Drawer */}
      <ProjectDrawer
        open={projectDrawerOpen}
        onClose={() => setProjectDrawerOpen(false)}
        onCreated={(created) => {
          const createdCityId =
            typeof created?.city === "object" ? created.city?._id : created?.city;
          if (createdCityId && createdCityId !== cityValue) {
            setValue("city", createdCityId, { shouldDirty: true });
          }
          if (created?._id) {
            setValue("project", created._id, { shouldDirty: true });
          }
          if (!editingProperty && created?.amenities?.length) {
            setValue("amenities", [...created.amenities], { shouldDirty: true });
          }
        }}
      />
    </Drawer>
  );
}
