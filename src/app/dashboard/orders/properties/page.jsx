"use client";

import React from "react";
import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import { Typography, Paper, Button } from "@mui/material";
import FolderIcon from "@mui/icons-material/Folder";
import { useRouter } from "next/navigation";

export default function PropertyOrdersPage() {
  const router = useRouter();

  return (
    <InnerDashboardLayout
      title="Property Token Bookings"
      subtitle="Verify token booking transactions for apartments, villas and plots"
    >
      <Paper elevation={0} sx={{ p: 8, border: 1, borderColor: "grey.200", borderRadius: 3, textAlign: "center" }}>
        <FolderIcon sx={{ fontSize: 64, color: "grey.400", mb: 2 }} />
        <Typography variant="h6" fontWeight="bold">Property Orders Module</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, maxW: 450, mx: "auto" }}>
          This section displays token payments and booking slips for properties. Property purchase features will be integrated soon.
        </Typography>
        <Button
          variant="contained"
          onClick={() => router.push("/dashboard")}
          sx={{ mt: 3, bgcolor: "black", textTransform: "none" }}
        >
          Back to Home
        </Button>
      </Paper>
    </InnerDashboardLayout>
  );
}
