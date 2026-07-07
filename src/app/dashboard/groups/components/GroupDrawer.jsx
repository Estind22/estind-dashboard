"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  Drawer, Button, TextField, Switch, FormControlLabel, Stack, Typography,
  FormControl, InputLabel, Select, MenuItem, Box, IconButton, Chip,
  Divider, Alert, FormHelperText, Checkbox, ListItemText, OutlinedInput
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGroups } from "@/hooks/useGroups";
import { useCities } from "@/hooks/useCities";
import { useLocalities } from "@/hooks/useLocalities";
import { useProjects } from "@/hooks/useProjects";
import { useProperties } from "@/hooks/useProperties";

const groupSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional().or(z.literal("")),
  city: z.string().min(1, "City selection is required"),
  groupType: z.enum(["properties", "projects", "localities"]),
  backgroundColor: z.string().default("#ffffff"),
  layoutType: z.enum(["scroll", "grid"]),
  active: z.boolean().default(true),
  sequence: z.coerce.number().min(0, "Sequence must be a non-negative number").default(0),
  properties: z.array(z.string()).default([]),
  projects: z.array(z.string()).default([]),
  localities: z.array(z.string()).default([]),
});

export default function GroupDrawer({ open, onClose, editingGroup = null, defaultCityId = "" }) {
  const isEditing = !!editingGroup;
  const { createGroup, updateGroup } = useGroups();
  const { citiesQuery } = useCities();
  const { localitiesQuery } = useLocalities();
  const { projectsQuery } = useProjects();
  const { propertiesQuery } = useProperties();

  const citiesDataQuery = citiesQuery({ page: 1, limit: 100, active: "true" });
  const citiesList = citiesDataQuery?.data?.data?.data?.cities || [];

  const {
    control, handleSubmit, reset, setValue, watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(groupSchema),
    defaultValues: {
      title: "", description: "", city: defaultCityId || "",
      groupType: "properties", backgroundColor: "#ffffff",
      layoutType: "scroll", active: true, sequence: 0,
      properties: [], projects: [], localities: []
    },
  });

  const cityValue = watch("city");
  const groupTypeValue = watch("groupType");
  const backgroundColorValue = watch("backgroundColor");
  const selectedProperties = watch("properties") || [];
  const selectedProjects = watch("projects") || [];
  const selectedLocalities = watch("localities") || [];

  // ---------- Fetch City Dependent Items ----------

  // Localities inside City
  const localitiesDataQuery = localitiesQuery({ city: cityValue, limit: 100 });
  const localitiesList = localitiesDataQuery?.data?.data?.data?.localities || localitiesDataQuery?.data?.data || [];

  // Projects inside City
  const projectsDataQuery = projectsQuery({ city: cityValue, limit: 100 });
  const projectsList = projectsDataQuery?.data?.data?.data?.projects || [];

  // Properties inside City
  const propertiesDataQuery = propertiesQuery({ city: cityValue, limit: 150 });
  const propertiesList = propertiesDataQuery?.data?.data?.data?.properties || [];

  // Sync default city selection when opening drawer
  useEffect(() => {
    if (!isEditing && defaultCityId) {
      setValue("city", defaultCityId);
    }
  }, [defaultCityId, isEditing, setValue]);

  // Populate form fields on edit mode
  useEffect(() => {
    if (editingGroup) {
      reset({
        title: editingGroup.title || "",
        description: editingGroup.description || "",
        city: editingGroup.city?._id || editingGroup.city || "",
        groupType: editingGroup.groupType || "properties",
        backgroundColor: editingGroup.backgroundColor || "#ffffff",
        layoutType: editingGroup.layoutType || "scroll",
        active: editingGroup.active ?? true,
        sequence: editingGroup.sequence || 0,
        properties: Array.isArray(editingGroup.properties) ? editingGroup.properties.map((p) => p._id || p) : [],
        projects: Array.isArray(editingGroup.projects) ? editingGroup.projects.map((p) => p._id || p) : [],
        localities: Array.isArray(editingGroup.localities) ? editingGroup.localities.map((l) => l._id || l) : []
      });
    } else {
      reset({
        title: "", description: "", city: defaultCityId || "",
        groupType: "properties", backgroundColor: "#ffffff",
        layoutType: "scroll", active: true, sequence: 0,
        properties: [], projects: [], localities: []
      });
    }
  }, [editingGroup, defaultCityId, reset]);

  // Reset selected lists if city value changes
  useEffect(() => {
    if (cityValue) {
      setValue("properties", []);
      setValue("projects", []);
      setValue("localities", []);
    }
  }, [cityValue, setValue]);

  const onSubmit = async (values) => {
    // Clean lists not matching the active groupType before submission
    if (values.groupType !== "properties") values.properties = [];
    if (values.groupType !== "projects") values.projects = [];
    if (values.groupType !== "localities") values.localities = [];

    if (isEditing) {
      updateGroup.mutate({ id: editingGroup._id, data: values }, { onSuccess: onClose });
    } else {
      createGroup.mutate(values, { onSuccess: onClose });
    }
  };

  const isPending = createGroup.isPending || updateGroup.isPending;

  const apiErrorMsg =
    createGroup.error?.response?.data?.message ||
    createGroup.error?.message ||
    updateGroup.error?.response?.data?.message ||
    updateGroup.error?.message ||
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
            {isEditing ? "Edit Group Details" : "Add Property Group"}
          </Typography>
          <IconButton onClick={onClose} size="small" disabled={isPending}>
            <CloseIcon />
          </IconButton>
        </Stack>
      </Box>

      {/* SCROLLABLE FORM BODY */}
      <Box sx={{ p: 3, flex: 1, overflowY: "auto" }}>
        <form id="group-drawer-form" onSubmit={handleSubmit(onSubmit)}>
          {apiErrorMsg && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => {
              if (createGroup.reset) createGroup.reset();
              if (updateGroup.reset) updateGroup.reset();
            }}>
              {apiErrorMsg}
            </Alert>
          )}

          <Stack spacing={3}>

            {/* Row 1: City & Group Type Selector */}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Controller
                name="city"
                control={control}
                render={({ field }) => (
                  <FormControl size="small" fullWidth error={!!errors.city}>
                    <InputLabel>City Context</InputLabel>
                    <Select {...field} label="City Context" disabled={isPending || isEditing}>
                      <MenuItem value="" disabled>Select City</MenuItem>
                      {citiesList.map((c) => (
                        <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>
                      ))}
                    </Select>
                    {errors.city && <FormHelperText>{errors.city.message}</FormHelperText>}
                  </FormControl>
                )}
              />

              <Controller
                name="groupType"
                control={control}
                render={({ field }) => (
                  <FormControl size="small" fullWidth disabled={isPending || isEditing}>
                    <InputLabel>Group Type Content</InputLabel>
                    <Select {...field} label="Group Type Content">
                      <MenuItem value="properties">Properties</MenuItem>
                      <MenuItem value="projects">Projects</MenuItem>
                      <MenuItem value="localities">Localities</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
            </Stack>

            {/* Title (Full Width) */}
            <Controller
              name="title"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Group Title / Heading"
                  placeholder="e.g. Premium Apartments"
                  size="small"
                  fullWidth
                  error={!!errors.title}
                  helperText={errors.title?.message}
                  disabled={isPending}
                />
              )}
            />

            {/* Row 2: Layout Type & Background Color picker */}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Controller
                name="layoutType"
                control={control}
                render={({ field }) => (
                  <FormControl size="small" fullWidth disabled={isPending}>
                    <InputLabel>Layout Type</InputLabel>
                    <Select {...field} label="Layout Type">
                      <MenuItem value="scroll">Horizontal Scroll</MenuItem>
                      <MenuItem value="grid">Grid Layout</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />

              {/* Background Color selector */}
              <Controller
                name="backgroundColor"
                control={control}
                render={({ field }) => (
                  <FormControl size="small" fullWidth>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <TextField
                        {...field}
                        label="Background Hex Color"
                        placeholder="#ffffff"
                        size="small"
                        fullWidth
                        disabled={isPending}
                      />
                      <input
                        type="color"
                        value={backgroundColorValue || "#ffffff"}
                        onChange={(e) => setValue("backgroundColor", e.target.value, { shouldDirty: true })}
                        disabled={isPending}
                        className="w-10 h-10 border border-gray-300 rounded cursor-pointer shrink-0"
                      />
                    </Stack>
                  </FormControl>
                )}
              />
            </Stack>

            {/* Description details */}
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Description Details"
                  placeholder="Subheading or details displayed on frontend"
                  size="small"
                  fullWidth
                  multiline
                  rows={2}
                  disabled={isPending}
                />
              )}
            />

            {/* Dynamic Items Multi-Selector depending on active groupType selected */}

            {/* 1. MAPPED PROPERTIES */}
            {groupTypeValue === "properties" && (
              <Controller
                name="properties"
                control={control}
                render={({ field }) => (
                  <FormControl size="small" fullWidth disabled={!cityValue || isPending}>
                    <InputLabel>Select Properties ({selectedProperties.length} chosen)</InputLabel>
                    <Select
                      {...field}
                      multiple
                      input={<OutlinedInput label={`Select Properties (${selectedProperties.length} chosen)`} />}
                      renderValue={(selected) => (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {selected.map((val) => {
                            const found = propertiesList.find((p) => p._id === val);
                            return (
                              <Chip key={val} label={found ? found.title : val} size="small" />
                            );
                          })}
                        </Box>
                      )}
                    >
                      {propertiesList.map((p) => (
                        <MenuItem key={p._id} value={p._id}>
                          <Checkbox checked={selectedProperties.indexOf(p._id) > -1} />
                          <ListItemText primary={`${p.title} (${p.propertyType} - ₹${p.price})`} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
            )}

            {/* 2. MAPPED PROJECTS */}
            {groupTypeValue === "projects" && (
              <Controller
                name="projects"
                control={control}
                render={({ field }) => (
                  <FormControl size="small" fullWidth disabled={!cityValue || isPending}>
                    <InputLabel>Select Projects ({selectedProjects.length} chosen)</InputLabel>
                    <Select
                      {...field}
                      multiple
                      input={<OutlinedInput label={`Select Projects (${selectedProjects.length} chosen)`} />}
                      renderValue={(selected) => (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {selected.map((val) => {
                            const found = projectsList.find((p) => p._id === val);
                            return (
                              <Chip key={val} label={found ? found.name : val} size="small" />
                            );
                          })}
                        </Box>
                      )}
                    >
                      {projectsList.map((p) => (
                        <MenuItem key={p._id} value={p._id}>
                          <Checkbox checked={selectedProjects.indexOf(p._id) > -1} />
                          <ListItemText primary={`${p.name} (${p.developer || "Independent"})`} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
            )}

            {/* 3. MAPPED LOCALITIES */}
            {groupTypeValue === "localities" && (
              <Controller
                name="localities"
                control={control}
                render={({ field }) => (
                  <FormControl size="small" fullWidth disabled={!cityValue || isPending}>
                    <InputLabel>Select Localities ({selectedLocalities.length} chosen)</InputLabel>
                    <Select
                      {...field}
                      multiple
                      input={<OutlinedInput label={`Select Localities (${selectedLocalities.length} chosen)`} />}
                      renderValue={(selected) => (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {selected.map((val) => {
                            const found = localitiesList.find((l) => l._id === val);
                            return (
                              <Chip key={val} label={found ? found.name : val} size="small" />
                            );
                          })}
                        </Box>
                      )}
                    >
                      {localitiesList.map((l) => (
                        <MenuItem key={l._id} value={l._id}>
                          <Checkbox checked={selectedLocalities.indexOf(l._id) > -1} />
                          <ListItemText primary={l.name} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
            )}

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
                      <Typography variant="body2" fontWeight="bold">Active Status</Typography>
                      <Typography variant="caption" color="text.secondary">Visible on home screen results</Typography>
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
            form="group-drawer-form"
            variant="contained"
            fullWidth
            disabled={isPending}
          >
            {isPending ? "Saving..." : isEditing ? "Save Changes" : "Create"}
          </Button>
        </Stack>
      </Box>

    </Drawer>
  );
}
