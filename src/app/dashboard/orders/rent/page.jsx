"use client";

import React from "react";
import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import { Typography, Paper, Button } from "@mui/material";
import DescriptionIcon from "@mui/icons-material/Description";
import { useRouter } from "next/navigation";

export default function RentOrdersPage() {
  const router = useRouter();

  return (
    <InnerDashboardLayout
      title="Rental Agreements"
      subtitle="Overview of residential and commercial leasing agreements"
    >
      <Paper elevation={0} sx={{ p: 8, border: 1, borderColor: "grey.200", borderRadius: 3, textAlign: "center" }}>
        <DescriptionIcon sx={{ fontSize: 64, color: "grey.400", mb: 2 }} />
        <Typography variant="h6" fontWeight="bold">Rental Agreements Module</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, maxW: 450, mx: "auto" }}>
          This section registers agreements, security deposit transactions, and tenant confirmations. Leasing features will be integrated soon.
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
