"use client";

import React, { useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Box, IconButton, CircularProgress
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCompanyDetails } from "@/hooks/useCompanyDetails";

const companyDetailsSchema = z.object({
  name: z.string().min(2, "Company Name must be at least 2 characters"),
  email: z.string().email("Must be a valid email address").or(z.literal("")),
  phone: z.string().min(6, "Must be a valid hotline number").or(z.literal("")),
  address: z.string().min(5, "Address must be at least 5 characters").or(z.literal("")),
  whatsappNumber: z.string().optional(),
  instagramLink: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
  linkedinLink: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
  facebookLink: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
  youtubeLink: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
  twitterLink: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
});

export default function CompanyDetailsDialog({ open, onClose, currentData = null }) {
  const { updateCompanyDetails } = useCompanyDetails();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(companyDetailsSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      whatsappNumber: "",
      instagramLink: "",
      linkedinLink: "",
      facebookLink: "",
      youtubeLink: "",
      twitterLink: ""
    },
  });

  // Populate form fields when data changes
  useEffect(() => {
    if (currentData) {
      reset({
        name: currentData.name || "",
        email: currentData.email || "",
        phone: currentData.phone || "",
        address: currentData.address || "",
        whatsappNumber: currentData.whatsappNumber || "",
        instagramLink: currentData.instagramLink || "",
        linkedinLink: currentData.linkedinLink || "",
        facebookLink: currentData.facebookLink || "",
        youtubeLink: currentData.youtubeLink || "",
        twitterLink: currentData.twitterLink || ""
      });
    }
  }, [currentData, reset]);

  const onFormSubmit = (values) => {
    updateCompanyDetails.mutate(values, {
      onSuccess: () => {
        onClose();
      }
    });
  };

  return (
    <Dialog
      open={open}
      onClose={() => !updateCompanyDetails.isLoading && onClose()}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "16px",
          boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1)"
        }
      }}
    >
      <DialogTitle sx={{ fontWeight: "bold", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span>Edit Company Details</span>
        <IconButton onClick={onClose} disabled={updateCompanyDetails.isLoading} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit(onFormSubmit)}>
        <DialogContent dividers sx={{ py: 3 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Company Name"
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  fullWidth
                  variant="outlined"
                />
              )}
            />

            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Support Email"
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  fullWidth
                  variant="outlined"
                />
              )}
            />

            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Hotline Number"
                  error={!!errors.phone}
                  helperText={errors.phone?.message}
                  fullWidth
                  variant="outlined"
                />
              )}
            />

            <Controller
              name="address"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Office Address"
                  error={!!errors.address}
                  helperText={errors.address?.message}
                  fullWidth
                  multiline
                  rows={2}
                  variant="outlined"
                />
              )}
            />

            <Controller
              name="whatsappNumber"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="WhatsApp Connect Number"
                  error={!!errors.whatsappNumber}
                  helperText={errors.whatsappNumber?.message}
                  fullWidth
                  variant="outlined"
                />
              )}
            />

            <Controller
              name="instagramLink"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Instagram Link"
                  error={!!errors.instagramLink}
                  helperText={errors.instagramLink?.message}
                  fullWidth
                  variant="outlined"
                />
              )}
            />

            <Controller
              name="linkedinLink"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="LinkedIn Link"
                  error={!!errors.linkedinLink}
                  helperText={errors.linkedinLink?.message}
                  fullWidth
                  variant="outlined"
                />
              )}
            />

            <Controller
              name="facebookLink"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Facebook Link"
                  error={!!errors.facebookLink}
                  helperText={errors.facebookLink?.message}
                  fullWidth
                  variant="outlined"
                />
              )}
            />

            <Controller
              name="youtubeLink"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="YouTube Link"
                  error={!!errors.youtubeLink}
                  helperText={errors.youtubeLink?.message}
                  fullWidth
                  variant="outlined"
                />
              )}
            />

            <Controller
              name="twitterLink"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Twitter Link"
                  error={!!errors.twitterLink}
                  helperText={errors.twitterLink?.message}
                  fullWidth
                  variant="outlined"
                />
              )}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2.5 }}>
          <Button
            onClick={onClose}
            color="inherit"
            disabled={updateCompanyDetails.isLoading}
            sx={{ fontWeight: "bold", textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={updateCompanyDetails.isPending}
            loading={updateCompanyDetails.isPending}
            loadingPosition="start"
            sx={{ fontWeight: "bold", textTransform: "none", boxShadow: "none" }}
          >
            {updateCompanyDetails.isLoading ? <CircularProgress size={20} color="inherit" /> : "Save Changes"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
