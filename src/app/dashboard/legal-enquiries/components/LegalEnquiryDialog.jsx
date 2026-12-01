"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Box,
  Stack,
  IconButton,
  Divider,
  Chip,
  Alert,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import toast from "react-hot-toast";

export default function LegalEnquiryDialog({
  open,
  enquiry,
  onClose,
  onSave,
  isSaving = false,
}) {
  const [status, setStatus] = useState("New");
  const [adminNotes, setAdminNotes] = useState("");
  const [documentUrl, setDocumentUrl] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (enquiry) {
      setStatus(enquiry.status || "New");
      setAdminNotes(enquiry.adminNotes || "");
      setDocumentUrl(enquiry.documentUrl || "");
      setDocumentName(enquiry.documentName || "");
      setSelectedFile(null);
    }
  }, [enquiry, open]);

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    if (status === "New" || status === "In Progress") {
      setStatus("Completed");
    }
    e.target.value = "";
  };

  const handleRemoveAttachedDoc = () => {
    setSelectedFile(null);
    setDocumentUrl("");
    setDocumentName("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!enquiry?._id) return;

    let finalDocUrl = documentUrl;
    let finalDocName = documentName;

    if (selectedFile) {
      setIsUploading(true);
      const toastId = toast.loading("Uploading legal document to Cloudflare R2...");
      try {
        const formData = new FormData();
        formData.append("file", selectedFile);
        formData.append("type", "legal-documents");

        const res = await fetch("/api/r2-presign-put", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          throw new Error(`Failed to upload ${selectedFile.name}`);
        }

        const data = await res.json();
        finalDocUrl = data.publicUrl;
        finalDocName = selectedFile.name;
        toast.success("Document uploaded successfully", { id: toastId });
      } catch (err) {
        console.error(err);
        toast.error(err.message || "Document upload failed", { id: toastId });
        setIsUploading(false);
        return;
      } finally {
        setIsUploading(false);
      }
    }

    await onSave({
      id: enquiry._id,
      status,
      adminNotes,
      documentUrl: finalDocUrl,
      documentName: finalDocName,
    });
  };

  const busy = isUploading || isSaving;

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          py: 2,
        }}
      >
        <Box>
          <Typography variant="h6" fontWeight="bold">
            Manage Legal Enquiry
          </Typography>
          {enquiry?.serviceTitle && (
            <Typography variant="caption" color="primary" fontWeight="bold">
              {enquiry.serviceTitle}
            </Typography>
          )}
        </Box>
        <IconButton onClick={onClose} size="small" disabled={busy}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.5, py: 2.5 }}>
          {/* Customer & Request Summary Box */}
          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              border: 1,
              borderColor: "divider",
              bgcolor: "background.default",
            }}
          >
            <Stack spacing={0.75}>
              <Typography variant="body2">
                <strong>Customer:</strong> {enquiry?.customer?.name || "N/A"} (
                {enquiry?.customer?.phone || "No Phone"})
              </Typography>
              {enquiry?.customer?.email && (
                <Typography variant="body2" color="text.secondary">
                  <strong>Email:</strong> {enquiry.customer.email}
                </Typography>
              )}
              {(enquiry?.cityName || enquiry?.propertyAddress) && (
                <Typography variant="body2">
                  <strong>Location:</strong>{" "}
                  {[enquiry?.propertyAddress, enquiry?.cityName].filter(Boolean).join(", ")}
                </Typography>
              )}
              {enquiry?.notes && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  <strong>Customer Notes:</strong> {enquiry.notes}
                </Typography>
              )}
            </Stack>
          </Box>

          {/* Status Selector */}
          <FormControl size="small" fullWidth disabled={busy}>
            <InputLabel>Request Status</InputLabel>
            <Select
              label="Request Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <MenuItem value="New">New</MenuItem>
              <MenuItem value="In Progress">In Progress</MenuItem>
              <MenuItem value="Completed">Completed</MenuItem>
              <MenuItem value="Cancelled">Cancelled</MenuItem>
            </Select>
          </FormControl>

          {/* Admin Notes */}
          <TextField
            label="Internal / Customer Remarks (Admin Notes)"
            placeholder="Add progress notes or details about the drafted document..."
            multiline
            rows={3}
            size="small"
            fullWidth
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            disabled={busy}
          />

          <Divider />

          {/* Cloudflare R2 Document Upload Section */}
          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              border: 1,
              borderColor: "divider",
              bgcolor: "background.default",
            }}
          >
            <Typography variant="subtitle2" fontWeight="bold" mb={0.5}>
              Final Legal Document (Cloudflare R2)
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" mb={1.5}>
              Upload the completed Rent Agreement / Legal Document (PDF, DOCX, or Image). Once saved, the customer can download it from their Website Profile.
            </Typography>

            <input
              id="legal-doc-upload-input"
              type="file"
              hidden
              accept=".pdf,.doc,.docx,image/*"
              onChange={handleFilePick}
              disabled={busy}
            />

            <label htmlFor="legal-doc-upload-input">
              <Button
                component="span"
                variant="outlined"
                startIcon={<CloudUploadIcon />}
                disabled={busy}
                sx={{ textTransform: "none", fontWeight: 700, mb: 1.5 }}
              >
                {selectedFile || documentUrl ? "Replace Document" : "Choose Document to Upload"}
              </Button>
            </label>

            {selectedFile && (
              <Alert
                severity="info"
                sx={{ mt: 1, borderRadius: 2 }}
                action={
                  <IconButton
                    size="small"
                    color="inherit"
                    onClick={() => setSelectedFile(null)}
                    disabled={busy}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                }
              >
                Ready to upload: <strong>{selectedFile.name}</strong> (
                {(selectedFile.size / 1024).toFixed(1)} KB)
              </Alert>
            )}

            {!selectedFile && documentUrl && (
              <Box
                sx={{
                  mt: 1,
                  p: 1.5,
                  borderRadius: 1.5,
                  border: 1,
                  borderColor: "divider",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                }}
              >
                <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
                  <InsertDriveFileIcon color="primary" fontSize="small" />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" fontWeight="bold" noWrap>
                      {documentName || "Uploaded Document"}
                    </Typography>
                    <Chip label="Attached" size="small" color="success" sx={{ height: 20, fontSize: 11 }} />
                  </Box>
                </Stack>

                <Stack direction="row" spacing={0.5} flexShrink={0}>
                  <IconButton
                    size="small"
                    component="a"
                    href={documentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open Document"
                  >
                    <OpenInNewIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={handleRemoveAttachedDoc}
                    disabled={busy}
                    title="Remove Document"
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Stack>
              </Box>
            )}
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, borderTop: 1, borderColor: "divider", gap: 1 }}>
          <Button onClick={onClose} variant="outlined" disabled={busy} sx={{ textTransform: "none" }}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={busy}
            loading={busy}
            loadingPosition="start"
            sx={{ textTransform: "none", fontWeight: 700 }}
          >
            {isUploading ? "Uploading Document..." : isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
