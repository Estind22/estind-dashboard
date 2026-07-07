"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, IconButton, Box, InputAdornment,
  Switch, FormControlLabel, Typography, FormControl, FormHelperText
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { staffSchema } from "@/lib/validations";

export default function AdminDialog({
  open,
  onClose,
  initialData = null,
  createMutation,
  updateMutation
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [backendError, setBackendError] = useState(null);

  const { register, handleSubmit, setValue, watch, reset, setError, formState: { errors } } = useForm({
    resolver: zodResolver(staffSchema),
    defaultValues: {
      uniqueId: "",
      name: "",
      email: "",
      phoneNo: "",
      password: "",
      designation: "",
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

    const payload = { ...data, role: "admin", permissions: [] };
    if (!payload.password) delete payload.password; // Don't send empty password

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
      <DialogTitle sx={{ borderBottom: "1px solid #e5e7eb", display: "flex", justifyContent: "space-between", alignItems: "center", py: 2 }}>
        <Typography variant="h6" fontWeight="bold">
          {initialData ? "Edit Admin" : "Create New Admin"}
        </Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)} autoComplete="off">
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.5, mt: 1 }}>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
            <FormControl fullWidth margin="normal" error={Boolean(errors.uniqueId)} className="!m-0">
              <TextField
                label="Unique ID"
                disabled={!!initialData}
                size="small"
                error={Boolean(errors.uniqueId)}
                placeholder="e.g. admin.name"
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
                label={initialData ? "Change Password (optional)" : "Password"}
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
