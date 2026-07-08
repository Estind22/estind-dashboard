"use client";

import React, { useState } from "react";
import { useCompanyDetails } from "@/hooks/useCompanyDetails";
import { Button, Tooltip } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import EditIcon from "@mui/icons-material/Edit";
import BusinessIcon from "@mui/icons-material/Business";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import InstagramIcon from "@mui/icons-material/Instagram";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import FacebookIcon from "@mui/icons-material/Facebook";
import YouTubeIcon from "@mui/icons-material/YouTube";
import TwitterIcon from "@mui/icons-material/Twitter";
import ShareIcon from "@mui/icons-material/Share";
import HomeIcon from "@mui/icons-material/Home";

import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import CompanyDetailsDialog from "./components/CompanyDetailsDialog";

export default function CompanyDetailsPage() {
  const { companyDetailsQuery } = useCompanyDetails();
  const { data, isLoading, isError, error, refetch, isFetching } = companyDetailsQuery();

  const [dialogOpen, setDialogOpen] = useState(false);

  const handleRefresh = () => {
    refetch();
  };

  return (
    <InnerDashboardLayout>
      {/* Redesigned Header Row matching Policies/Cities page structure */}
      <div className="mb-5 mt-1 flex items-center justify-between flex-col sm:flex-row gap-3">
        <div>
          <h2 className="font-bold text-3xl mt-1">Company Details</h2>
          <p className="text-gray-500 text-base">Manage company profiles, social profiles, and contact details.</p>
        </div>

        <div className="flex gap-3 justify-start w-full sm:w-auto">
          {/* Outlined MUI Refresh Button inside Tooltip */}
          <Tooltip title="Refresh Settings" arrow>
            <span>
              <Button
                variant="outlined"
                onClick={handleRefresh}
                aria-label="Refresh"
                disabled={isLoading || isFetching}
              >
                <RefreshIcon className={isFetching ? "animate-spin" : ""} />
              </Button>
            </span>
          </Tooltip>

          {/* Solid MUI Edit Button inside Tooltip */}
          <Tooltip title="Edit Profile Details" arrow>
            <span>
              <Button
                variant="contained"
                onClick={() => setDialogOpen(true)}
                disabled={isLoading}
                startIcon={<EditIcon />}
              >
                Edit Details
              </Button>
            </span>
          </Tooltip>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-card rounded-2xl border border-border">
          <div className="w-10 h-10 border-4 border-border border-t-foreground rounded-full animate-spin"></div>
          <p className="text-xs text-muted font-bold mt-4">Loading system settings...</p>
        </div>
      ) : isError ? (
        <div className="p-6 bg-card border border-border rounded-2xl text-center py-12">
          <p className="text-red-500 text-sm font-bold">
            {error?.response?.data?.message || "Failed to load settings from server."}
          </p>
          <button
            onClick={handleRefresh}
            className="mt-4 px-6 py-2 bg-foreground text-background font-bold text-xs rounded-lg transition"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

          {/* LEFT COLUMN: Primary Company Details */}
          <div className="bg-card rounded-2xl border border-border p-6 space-y-5">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <BusinessIcon className="w-5 h-5 text-muted" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-muted">Primary Contacts</h2>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="p-4 bg-card2 rounded-xl border border-border flex items-start gap-3">
                <BusinessIcon className="w-5 h-5 text-muted shrink-0 mt-0.5" />
                <div>
                  <span className="text-[9px] font-extrabold uppercase text-muted tracking-wider block">Company Name</span>
                  <span className="text-sm font-bold mt-1 block">{data?.name || "-"}</span>
                </div>
              </div>

              <div className="p-4 bg-card2 rounded-xl border border-border flex items-start gap-3">
                <EmailIcon className="w-5 h-5 text-muted shrink-0 mt-0.5" />
                <div>
                  <span className="text-[9px] font-extrabold uppercase text-muted tracking-wider block">Support Email</span>
                  <span className="text-sm font-bold mt-1 block">{data?.email || "-"}</span>
                </div>
              </div>

              <div className="p-4 bg-card2 rounded-xl border border-border flex items-start gap-3">
                <PhoneIcon className="w-5 h-5 text-muted shrink-0 mt-0.5" />
                <div>
                  <span className="text-[9px] font-extrabold uppercase text-muted tracking-wider block">Phone Number</span>
                  <span className="text-sm font-bold mt-1 block">{data?.phone || "-"}</span>
                </div>
              </div>

              <div className="p-4 bg-card2 rounded-xl border border-border flex items-start gap-3">
                <WhatsAppIcon className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[9px] font-extrabold uppercase text-emerald-700 tracking-wider block">WhatsApp Connect</span>
                  <span className="text-sm font-bold mt-1 block">{data?.whatsappNumber || "-"}</span>
                </div>
              </div>

              <div className="p-4 bg-card2 rounded-xl border border-border flex items-start gap-3">
                <HomeIcon className="w-5 h-5 text-muted shrink-0 mt-0.5" />
                <div>
                  <span className="text-[9px] font-extrabold uppercase text-muted tracking-wider block">Office Address</span>
                  <span className="text-sm font-bold mt-1 block">{data?.address || "-"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Social Media Links */}
          <div className="bg-card rounded-2xl border border-border p-6 space-y-5">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <ShareIcon className="w-5 h-5 text-muted" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-muted">Social Media Links</h2>
            </div>

            <div className="flex flex-col gap-4">
              {/* Instagram */}
              <div className="p-4 bg-card2 rounded-xl border border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-pink-500/10 flex items-center justify-center border border-pink-500/15">
                    <InstagramIcon className="w-4 h-4 text-pink-600" />
                  </div>
                  <span className="text-sm font-bold">Instagram</span>
                </div>
                <a
                  href={data?.instagramLink || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-muted hover:underline max-w-[200px] truncate"
                >
                  {data?.instagramLink ? "Open Link →" : "Not Linked"}
                </a>
              </div>

              {/* LinkedIn */}
              <div className="p-4 bg-card2 rounded-xl border border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/15">
                    <LinkedInIcon className="w-4 h-4 text-blue-600" />
                  </div>
                  <span className="text-sm font-bold">LinkedIn</span>
                </div>
                <a
                  href={data?.linkedinLink || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-muted hover:underline max-w-[200px] truncate"
                >
                  {data?.linkedinLink ? "Open Link →" : "Not Linked"}
                </a>
              </div>

              {/* Facebook */}
              <div className="p-4 bg-card2 rounded-xl border border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/15">
                    <FacebookIcon className="w-4 h-4 text-indigo-600" />
                  </div>
                  <span className="text-sm font-bold">Facebook</span>
                </div>
                <a
                  href={data?.facebookLink || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-muted hover:underline max-w-[200px] truncate"
                >
                  {data?.facebookLink ? "Open Link →" : "Not Linked"}
                </a>
              </div>

              {/* YouTube */}
              <div className="p-4 bg-card2 rounded-xl border border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-red-500/10 flex items-center justify-center border border-red-500/15">
                    <YouTubeIcon className="w-4 h-4 text-red-600" />
                  </div>
                  <span className="text-sm font-bold">YouTube</span>
                </div>
                <a
                  href={data?.youtubeLink || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-muted hover:underline max-w-[200px] truncate"
                >
                  {data?.youtubeLink ? "Open Link →" : "Not Linked"}
                </a>
              </div>

              {/* Twitter */}
              <div className="p-4 bg-card2 rounded-xl border border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sky-500/10 flex items-center justify-center border border-sky-500/15">
                    <TwitterIcon className="w-4 h-4 text-sky-600" />
                  </div>
                  <span className="text-sm font-bold">Twitter</span>
                </div>
                <a
                  href={data?.twitterLink || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-muted hover:underline max-w-[200px] truncate"
                >
                  {data?.twitterLink ? "Open Link →" : "Not Linked"}
                </a>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* MUI Company Details Dialog */}
      <CompanyDetailsDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        currentData={data}
      />
    </InnerDashboardLayout>
  );
}
