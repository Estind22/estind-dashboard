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
import { useProperties } from "@/hooks/useProperties";
import { useCities } from "@/hooks/useCities";
import { useLocalities } from "@/hooks/useLocalities";
import { useProjects } from "@/hooks/useProjects";
import { useStaffs } from "@/hooks/useStaffs";
import CityDialog from "../../cities/components/CityDialog";
import LocalityDialog from "../../localities/components/LocalityDialog";
import RTEFieldGlobal from "@/components/shared/RTEFieldGlobal";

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

export default function PropertyDrawer({ open, onClose, editingProperty = null }) {
  const isEditing = !!editingProperty;
  const { createProperty, updateProperty } = useProperties();
  const { citiesQuery } = useCities();
  const { localitiesQuery } = useLocalities();
  const { projectsQuery } = useProjects();

  const [cityDialogOpen, setCityDialogOpen] = useState(false);
  const [localityDialogOpen, setLocalityDialogOpen] = useState(false);

  const [newAmenity, setNewAmenity] = useState("");
  const [newImage, setNewImage] = useState("");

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
      bhk: null, bathrooms: null, floor: null, furnishingStatus: "",
      areaValue: 0, areaUnit: "Sq-Ft", facing: "", parking: 0,
      bookingStatus: "Available", active: true, description: "",
      amenities: [], images: []
    },
  });

  const titleValue = watch("title");
  const cityValue = watch("city");
  const localityValue = watch("locality");
  const sectorTypeValue = watch("sectorType");
  const listingTypeValue = watch("listingType");
  const propertyTypeValue = watch("propertyType");
  const amenitiesValue = watch("amenities") || [];
  const imagesValue = watch("images") || [];

  // Fetch localities dynamically based on selected city in drawer
  const localitiesDataQuery = localitiesQuery({ city: cityValue, active: "true" });
  const localitiesList = localitiesDataQuery?.data?.data?.data?.localities || localitiesDataQuery?.data?.data || [];

  // Fetch projects dynamically based on selected city in drawer
  const projectsDataQuery = projectsQuery({ city: cityValue, active: "true", limit: 100 });
  const projectsList = projectsDataQuery?.data?.data?.data?.projects || [];

  // Auto-generate slug from title
  useEffect(() => {
    if (titleValue) {
      const generated = titleValue
        .toLowerCase().trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-");
      setValue("slug", generated, { shouldValidate: true });
    }
  }, [titleValue, setValue]);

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
        images: editingProperty.images || []
      });
    } else {
      reset({
        title: "", slug: "", city: "", locality: "", project: "", keyman: "",
        listingType: "Sale", sectorType: "Residential", propertyType: "",
        price: 0, tokenAmount: 0, deposit: "",
        bhk: null, bathrooms: null, floor: null, furnishingStatus: "",
        areaValue: 0, areaUnit: "Sq-Ft", facing: "", parking: 0,
        bookingStatus: "Available", active: true, description: "",
        amenities: [], images: []
      });
    }
  }, [editingProperty, reset]);

  const handleAddAmenity = () => {
    const trimmed = newAmenity.trim();
    if (trimmed && !amenitiesValue.includes(trimmed)) {
      setValue("amenities", [...amenitiesValue, trimmed], { shouldDirty: true });
      setNewAmenity("");
    }
  };

  const handleRemoveAmenity = (name) => {
    setValue("amenities", amenitiesValue.filter((a) => a !== name), { shouldDirty: true });
  };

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
    if (values.sectorType === "Commercial") {
      values.bhk = null;
      values.bathrooms = null;
      values.furnishingStatus = "";
    }
    if (values.listingType === "Sale") {
      values.deposit = "";
    }
    if (values.propertyType !== "Apartment" && values.propertyType !== "Builder Floor") {
      values.floor = null;
    }

    if (isEditing) {
      updateProperty.mutate({ id: editingProperty._id, data: values }, { onSuccess: onClose });
    } else {
      createProperty.mutate(values, { onSuccess: onClose });
    }
  };

  const isPending = createProperty.isPending || updateProperty.isPending;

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
                        setValue("project", "");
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

            {/* Associated Project */}
            <Controller
              name="project"
              control={control}
              render={({ field }) => (
                <FormControl size="small" fullWidth disabled={!cityValue || isPending}>
                  <InputLabel>Associated Project</InputLabel>
                  <Select {...field} label="Associated Project">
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

                {isFloorRequired && (
                  <Controller
                    name="floor"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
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

            {/* Amenities (Predefined Multiple Checkboxes) */}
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

            {/* Image URLs */}
            <Stack spacing={1}>
              <Typography variant="body2" fontWeight="bold">Image URLs</Typography>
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

            {/* Description */}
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
            sx={{ bgcolor: "black", "&:hover": { bgcolor: "zinc-900" } }}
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
    </Drawer>
  );
}
