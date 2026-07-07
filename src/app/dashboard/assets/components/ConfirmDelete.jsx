"use client";

import React from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    IconButton
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

export default function ConfirmDelete({
    open,
    onClose,
    onConfirm,
    loading
}) {
    if (!open) return null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
            <DialogTitle className="flex items-center justify-between">
                Delete document
                <IconButton size="small" onClick={onClose}>
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>

            <DialogContent dividers>
                <p className="text-sm text-red-600 mt-2">
                    This action will delete the document permanently.
                </p>

                <p className="text-xs text-gray-500 mt-3">
                    This action cannot be undone.
                </p>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>
                    Cancel
                </Button>

                <Button
                    variant="contained"
                    color="error"
                    onClick={onConfirm}
                    disabled={loading}
                    loading={loading}
                    loadingPosition="start"
                    sx={{ textTransform: "capitalize" }}
                >
                    Remove
                </Button>
            </DialogActions>
        </Dialog>
    );
}
