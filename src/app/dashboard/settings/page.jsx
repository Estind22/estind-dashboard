"use client";

import React, { useState, useEffect } from "react";
import {
  Box,
  Tabs,
  Tab,
  TextField,
  Button,
  Typography,
  Paper,
  InputAdornment,
  Switch,
  FormControlLabel,
} from "@mui/material";
import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import { useSettings } from "@/hooks/useSettings";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState(0);
  const { getSettingQuery, updateSetting } = useSettings();
  const { data: response, isLoading } = getSettingQuery("property_posting_charge");
  const { data: legalResponse, isLoading: legalLoading } = getSettingQuery("legal_support_enabled");

  const [chargeAmount, setChargeAmount] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (response?.data?.data) {
      setChargeAmount(response.data.data.value || 0);
    }
  }, [response]);

  const legalEnabled = legalResponse?.data?.data?.value ?? true;

  const handleToggleLegalSupport = (e) => {
    updateSetting.mutate({
      key: "legal_support_enabled",
      value: e.target.checked,
    });
  };

  const handleSaveCharges = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSetting.mutateAsync({
        key: "property_posting_charge",
        value: Number(chargeAmount)
      });
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <InnerDashboardLayout>
      <div className="mb-6">
        <h2 className="font-bold text-3xl mt-1">Settings</h2>
        <p className="text-gray-500 text-base">Manage application configurations and operational settings.</p>
      </div>

      <Box sx={{ width: "100%" }}>
        <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={(_, val) => setActiveTab(val)}
            sx={{
              "& .MuiTab-root": { fontSize: 13, fontWeight: 700, textTransform: "none" },
            }}
          >
            <Tab label="Property Posting Charges" />
            <Tab label="Legal Support" />
          </Tabs>
        </Box>

        {activeTab === 0 && (
          <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: 1, borderColor: "divider", maxWidth: 600 }}>
            <form onSubmit={handleSaveCharges} className="space-y-6">
              <div>
                <Typography variant="h6" fontWeight="800" sx={{ mb: 1 }}>
                  Set Property Listing Charges
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Configure the fee customers must pay via Razorpay to submit and register their properties on the website. Set to 0 to make it free.
                </Typography>

                <TextField
                  label="Posting Charge Amount"
                  type="number"
                  fullWidth
                  required
                  value={chargeAmount}
                  disabled={isLoading}
                  onChange={(e) => setChargeAmount(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    },
                  }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px" } }}
                />
              </div>

              <Button
                type="submit"
                variant="contained"
                disabled={saving || isLoading}
                sx={{
                  textTransform: "none",
                }}
              >
                {saving ? "Saving Changes..." : "Save Settings"}
              </Button>
            </form>
          </Paper>
        )}

        {activeTab === 1 && (
          <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: 1, borderColor: "divider", maxWidth: 600 }}>
            <Typography variant="h6" fontWeight="800" sx={{ mb: 1 }}>
              Legal Support Service Availability
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Turn Legal Support ON or OFF for the public website. When turned OFF, customers will see a temporarily unavailable notice and will not be able to submit new legal enquiries.
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={Boolean(legalEnabled)}
                  onChange={handleToggleLegalSupport}
                  disabled={legalLoading || updateSetting.isPending}
                  color="primary"
                />
              }
              label={
                <Typography variant="body1" fontWeight="700">
                  {legalEnabled ? "Service Active (Visible & Accepting Enquiries)" : "Service Paused (Disabled on Website)"}
                </Typography>
              }
            />
          </Paper>
        )}
      </Box>
    </InnerDashboardLayout>
  );
}
