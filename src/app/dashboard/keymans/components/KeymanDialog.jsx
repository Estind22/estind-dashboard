"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, IconButton, Box, InputAdornment,
  Switch, FormControlLabel, Typography, FormControl, FormHelperText, InputLabel, Select, MenuItem
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { staffSchema } from "@/lib/validations";
import { useCities } from "@/hooks/useCities";

export default function KeymanDialog({
  open,
  onClose,
  initialData = null,
  createMutation,
  updateMutation
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [backendError, setBackendError] = useState(null);

  const { citiesQuery } = useCities();
  const citiesDataQuery = citiesQuery({ page: 1, limit: 100, active: "true" });
  const citiesList = citiesDataQuery?.data?.data?.data?.cities || [];

  const { register, handleSubmit, setValue, watch, reset, setError, control, formState: { errors } } = useForm({
    resolver: zodResolver(staffSchema),
    defaultValues: {
      uniqueId: "",
      name: "",
      email: "",
      phoneNo: "",
      password: "",
      designation: "",
      city: "",
      active: true,
      permissions: []
    }
  });

  useEffect(() => {
    if (open) {
      setBackendError(null);
      if (initialData) {
        reset({
          uniqueId: initialData.uniqueId || "",
          name: initialData.name || "",
          email: initialData.email || "",
          phoneNo: initialData.phoneNo || "",
          password: "",
          designation: initialData.designation || "",
          city: initialData.city?._id || initialData.city || "",
          active: initialData.active ?? true,
          permissions: []
        });
      } else {
        reset({
          uniqueId: "",
          name: "",
          email: "",
          phoneNo: "",
          password: "",
          designation: "",
          city: "",
          active: true,
          permissions: []
        });
      }
    }
  }, [initialData, open, reset]);

  const watchedActive = watch("active");

  const onSubmit = async (data) => {
    if (!initialData && (!data.password || data.password.length < 6)) {
      setError("password", { type: "manual", message: "Password of minimum 6 characters is required" });
      return;
    }

    const payload = { 
      ...data, 
      role: "keyman", 
      permissions: [],
      city: data.city || null
    };
    if (!payload.password) delete payload.password;

    const mutation = initialData ? updateMutation : createMutation;
    const args = initialData ? { userId: initialData._id, data: payload } : { data: payload };

    try {
      setBackendError(null);
      await mutation.mutateAsync(args);
      onClose();
    } catch (err) {
      const errMsg = err?.response?.data?.message || err?.message || "Failed to process request";
      setBackendError(errMsg);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ m: 0, p: 2, fontWeight: 700, fontSize: "1.25rem" }}>
        {initialData ? "Edit Keyman details" : "Add Keyman details"}
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: "absolute",
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
          disabled={isLoading}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent dividers sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2.5 }}>
          
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
            <FormControl fullWidth margin="normal" error={Boolean(errors.uniqueId)} className="!m-0">
              <TextField
                label="Unique ID"
                size="small"
                error={Boolean(errors.uniqueId)}
                placeholder="e.g. keyman.name"
                autoComplete="one-time-code"
                {...register("uniqueId", {
                  onChange: (e) => {
                    e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, "");
                  }
                })}
              />
              {errors.uniqueId && (
                <FormHelperText>{errors.uniqueId.message}</FormHelperText>
              )}
            </FormControl>

            <FormControl fullWidth margin="normal" error={Boolean(errors.name)} className="!m-0">
              <TextField
                label="Name"
                size="small"
                error={Boolean(errors.name)}
                autoComplete="new-password"
                {...register("name")}
              />
              {errors.name && (
                <FormHelperText>{errors.name.message}</FormHelperText>
              )}
            </FormControl>
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
            <FormControl fullWidth margin="normal" error={Boolean(errors.email)} className="!m-0">
              <TextField
                label="Email"
                type="email"
                size="small"
                error={Boolean(errors.email)}
                autoComplete="new-password"
                {...register("email")}
              />
              {errors.email && (
                <FormHelperText>{errors.email.message}</FormHelperText>
              )}
            </FormControl>

            <FormControl fullWidth margin="normal" error={Boolean(errors.phoneNo)} className="!m-0">
              <TextField
                label="Phone Number"
                size="small"
                error={Boolean(errors.phoneNo)}
                autoComplete="new-password"
                {...register("phoneNo", {
                  onChange: (e) => {
                    e.target.value = e.target.value.replace(/[^0-9]/g, "");
                  }
                })}
              />
              {errors.phoneNo && (
                <FormHelperText>{errors.phoneNo.message}</FormHelperText>
              )}
            </FormControl>
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
            <FormControl fullWidth margin="normal" error={Boolean(errors.password)} className="!m-0">
              <TextField
                label={initialData ? "Password (Leave blank to keep current)" : "Password"}
                type={showPassword ? "text" : "password"}
                size="small"
                error={Boolean(errors.password)}
                autoComplete="new-password"
                {...register("password")}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                        {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              {errors.password && (
                <FormHelperText>{errors.password.message}</FormHelperText>
              )}
            </FormControl>

            <FormControl fullWidth margin="normal" error={Boolean(errors.designation)} className="!m-0">
              <TextField
                label="Designation"
                size="small"
                error={Boolean(errors.designation)}
                {...register("designation")}
              />
              {errors.designation && (
                <FormHelperText>{errors.designation.message}</FormHelperText>
              )}
            </FormControl>
          </Box>

          {/* Associated City Dropdown */}
          <Controller
            name="city"
            control={control}
            render={({ field }) => (
              <FormControl size="small" fullWidth error={Boolean(errors.city)}>
                <InputLabel>Associated City</InputLabel>
                <Select {...field} label="Associated City">
                  <MenuItem value="">Unassigned / None</MenuItem>
                  {citiesList.map((c) => (
                    <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>
                  ))}
                </Select>
                {errors.city && <FormHelperText>{errors.city.message}</FormHelperText>}
              </FormControl>
            )}
          />

          {initialData && (
            <FormControlLabel
              control={
                <Switch
                  checked={watchedActive}
                  onChange={(e) => setValue("active", e.target.checked)}
                  color="primary"
                />
              }
              label="Active Status"
            />
          )}

          {/* Backend Error Alert Box */}
          {backendError && (
            <Box sx={{
              p: 1.5,
              border: "1px solid #fecaca",
              bgcolor: "#fef2f2",
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              gap: 1
            }}>
              <ErrorOutlineIcon sx={{ color: "#dc2626", fontSize: 20 }} />
              <Typography variant="body2" sx={{ color: "#dc2626", fontWeight: 600 }}>
                Error: {backendError}
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={onClose} variant="outlined" sx={{ textTransform: "none" }}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={isLoading}
            loading={isLoading}
            loadingPosition="start"
            sx={{ textTransform: "none" }}
          >
            {initialData ? "Save Changes" : "Save"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
