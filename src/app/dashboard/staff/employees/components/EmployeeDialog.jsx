"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, IconButton, Box, InputAdornment,
  Switch, FormControlLabel, Typography, Paper, FormGroup, Checkbox,
  FormControl, FormHelperText
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { staffSchema } from "@/lib/validations";

const PERMISSION_BLOCKS = {
  Blogs: [
    { key: "blogs.view", label: "View Blogs" },
    { key: "blogs.create", label: "Create Blog" },
    { key: "blogs.update", label: "Update Blog" },
    { key: "blogs.delete", label: "Delete Blog" },
    { key: "categories.view", label: "View Categories" },
    { key: "categories.create", label: "Create Category" },
    { key: "categories.update", label: "Update Category" },
    { key: "categories.delete", label: "Delete Category" }
  ],
  Policies: [
    { key: "policies.view", label: "View Policies" },
    { key: "policies.create", label: "Create Policy" },
    { key: "policies.update", label: "Update Policy" },
    { key: "policies.delete", label: "Delete Policy" },
    { key: "policies.viewExtra", label: "View Extra Policies" }
  ],
  Assets: [
    { key: "assets.create", label: "Create Asset" },
    { key: "assets.download", label: "Download Asset" },
    { key: "assets.view", label: "View Asset" },
    { key: "assets.delete", label: "Delete Asset" }
  ]
};

export default function EmployeeDialog({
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

  const watchedPermissions = watch("permissions") || [];
  const watchedActive = watch("active");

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
          permissions: initialData.permissions || []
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

  const handlePermissionChange = (permKey, checked) => {
    if (checked) {
      setValue("permissions", [...watchedPermissions, permKey], { shouldValidate: true });
    } else {
      setValue("permissions", watchedPermissions.filter(p => p !== permKey), { shouldValidate: true });
    }
  };

  const handleSelectAllBlock = (blockKey, checked) => {
    const blockPerms = PERMISSION_BLOCKS[blockKey].map(p => p.key);
    if (checked) {
      const merged = Array.from(new Set([...watchedPermissions, ...blockPerms]));
      setValue("permissions", merged, { shouldValidate: true });
    } else {
      const filtered = watchedPermissions.filter(p => !blockPerms.includes(p));
      setValue("permissions", filtered, { shouldValidate: true });
    }
  };

  const isBlockAllSelected = (blockKey) => {
    const blockPerms = PERMISSION_BLOCKS[blockKey].map(p => p.key);
    return blockPerms.every(p => watchedPermissions.includes(p));
  };

  const onSubmit = async (data) => {
    if (!initialData && (!data.password || data.password.length < 6)) {
      setError("password", { type: "manual", message: "Password of minimum 6 characters is required" });
      return;
    }

    const payload = { ...data, role: "employee" };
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
      <DialogTitle sx={{ borderBottom: 1, borderColor: "divider", display: "flex", justifyContent: "space-between", alignItems: "center", py: 2 }}>
        <Typography variant="h6" fontWeight="bold">
          {initialData ? "Edit Employee" : "Create New Employee"}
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
                placeholder="e.g. employee.name"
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

          {/* Permissions Section */}
          <Typography variant="subtitle1" fontWeight="bold" sx={{ mt: 1, mb: -0.5 }}>
            Assign Permissions
          </Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {Object.keys(PERMISSION_BLOCKS).map((blockKey) => {
              const allSelected = isBlockAllSelected(blockKey);
              return (
                <Paper key={blockKey} variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: "background.default", borderColor: "divider" }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: 1, borderColor: "divider", pb: 1, mb: 1.5 }}>
                    <Typography variant="subtitle2" fontWeight="bold" color="primary">
                      {blockKey}
                    </Typography>
                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          checked={allSelected}
                          onChange={(e) => handleSelectAllBlock(blockKey, e.target.checked)}
                        />
                      }
                      label={<Typography variant="caption" fontWeight="bold">Select All</Typography>}
                    />
                  </Box>
                  <FormGroup sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1 }}>
                    {PERMISSION_BLOCKS[blockKey].map((perm) => (
                      <FormControlLabel
                        key={perm.key}
                        control={
                          <Checkbox
                            size="small"
                            checked={watchedPermissions.includes(perm.key)}
                            onChange={(e) => handlePermissionChange(perm.key, e.target.checked)}
                          />
                        }
                        label={<Typography variant="body2" sx={{ fontSize: "13px" }}>{perm.label}</Typography>}
                      />
                    ))}
                  </FormGroup>
                </Paper>
              );
            })}
          </Box>

          {/* Backend Error Alert Box */}
          {backendError && (
            <Box sx={{
              p: 1.5,
              border: 1,
              borderColor: "error.main",
              bgcolor: (theme) => theme.palette.mode === "dark" ? "rgba(220, 38, 38, 0.12)" : "#fef2f2",
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              gap: 1
            }}>
              <ErrorOutlineIcon color="error" sx={{ fontSize: 20 }} />
              <Typography variant="body2" color="error.main" sx={{ fontWeight: 600 }}>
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
