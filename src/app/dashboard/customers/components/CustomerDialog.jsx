"use client";

import React, { useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Switch, FormControlLabel, Stack, Box, Typography
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCustomers } from "@/hooks/useCustomers";

const customerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  dob: z.string().nullable().optional(),
  active: z.boolean().default(true),
});

export default function CustomerDialog({ open, onClose, customer = null }) {
  const { updateCustomer } = useCustomers();

  const {
    control, handleSubmit, reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: "",
      phone: "",
      dob: "",
      active: true
    },
  });

  useEffect(() => {
    if (customer) {
      // Format DOB to YYYY-MM-DD
      let formattedDob = "";
      if (customer.dob) {
        formattedDob = new Date(customer.dob).toISOString().split('T')[0];
      }

      reset({
        name: customer.name || "",
        phone: customer.phone || "",
        dob: formattedDob || "",
        active: customer.active ?? true
      });
    } else {
      reset({
        name: "",
        phone: "",
        dob: "",
        active: true
      });
    }
  }, [customer, reset]);

  const onSubmit = (values) => {
    if (!customer) return;
    
    // Convert empty string DOB to null
    const payload = {
      ...values,
      dob: values.dob ? new Date(values.dob).toISOString() : null
    };

    updateCustomer.mutate(
      { id: customer._id, data: payload },
      { onSuccess: onClose }
    );
  };

  const isPending = updateCustomer.isPending;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle fontWeight="bold">
        Edit Customer Details
      </DialogTitle>
      
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent dividers>
          <Stack spacing={3}>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Name"
                  fullWidth
                  size="small"
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  disabled={isPending}
                />
              )}
            />

            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Phone Number"
                  fullWidth
                  size="small"
                  error={!!errors.phone}
                  helperText={errors.phone?.message}
                  disabled={isPending}
                />
              )}
            />

            <Controller
              name="dob"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Date of Birth"
                  type="date"
                  fullWidth
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  error={!!errors.dob}
                  helperText={errors.dob?.message}
                  disabled={isPending}
                />
              )}
            />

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
                      <Typography variant="body2" fontWeight="bold">Active Visibility / Status</Typography>
                      <Typography variant="caption" color="text.secondary">Inactive accounts cannot request OTP logins</Typography>
                    </Box>
                  }
                />
              )}
            />
          </Stack>
        </DialogContent>
        
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} variant="outlined" disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={isPending} sx={{ bgcolor: "black", "&:hover": { bgcolor: "zinc-900" } }}>
            {isPending ? "Saving..." : "Save Changes"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
