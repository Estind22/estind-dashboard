"use client";
import React, { useState, useEffect } from "react";
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, Typography, FormControl, FormLabel,
    RadioGroup, FormControlLabel, Radio, Select,
    MenuItem, CircularProgress, Box, Alert
} from "@mui/material";
import { useStaffs } from "@/hooks/useStaffs";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

export default function DeleteStaffDialog({ open, onClose, userId, staffName, onDeleteConfirm, loading }) {
    const { checkDeleteUser, systemUsersQuery } = useStaffs();
    const [checkData, setCheckData] = useState(null);
    const [checking, setChecking] = useState(false);
    const [actionType, setActionType] = useState("unassign"); // "unassign" or "transfer"
    const [transferTarget, setTransferTarget] = useState("");

    // Fetch active system users for transfer option
    const usersRes = systemUsersQuery({ status: "true", limit: 100 }, { enabled: open });
    const activeUsersList = usersRes?.data?.data?.data?.users || [];
    const otherUsers = activeUsersList.filter(u => u._id !== userId);

    useEffect(() => {
        if (open && userId) {
            setChecking(true);
            setCheckData(null);
            setActionType("unassign");
            setTransferTarget("");
            checkDeleteUser.mutate({ userId }, {
                onSuccess: (res) => {
                    setCheckData(res.data.data);
                    setChecking(false);
                },
                onError: () => {
                    setChecking(false);
                }
            });
        }
    }, [open, userId]);

    const handleConfirm = () => {
        const payload = {};
        if (checkData && !checkData.canDelete && actionType === "transfer") {
            if (!transferTarget) {
                alert("Please select a target user for transfer");
                return;
            }
            payload.transferTo = transferTarget;
        }
        onDeleteConfirm(payload);
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, borderBottom: "1px solid #e5e7eb", pb: 2 }}>
                <WarningAmberIcon color="warning" />
                <Typography variant="h6" fontWeight="bold">Delete {staffName || "Staff Member"}</Typography>
            </DialogTitle>

            <DialogContent sx={{ mt: 2, pb: 1 }}>
                {checking ? (
                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", py: 4, gap: 2 }}>
                        <CircularProgress size={32} />
                        <Typography variant="body2" color="text.secondary">Checking active assignments...</Typography>
                    </Box>
                ) : checkData ? (
                    <Box>
                        {checkData.canDelete ? (
                            <Typography variant="body1" sx={{ mb: 2 }}>
                                Are you sure you want to delete <strong>{staffName}</strong>? This action will soft-delete their account and disable login. It cannot be undone.
                            </Typography>
                        ) : (
                            <Box>
                                <Alert severity="warning" sx={{ mb: 3 }}>
                                    <strong>{staffName}</strong> has active assignments in the system. You must resolve these before deleting:
                                    <ul style={{ margin: "8px 0 0 16px", padding: 0 }}>
                                        <li>{checkData.counts.leads} Lead(s)</li>
                                        <li>{checkData.counts.tasks} Open Task(s)</li>
                                        <li>{checkData.counts.meetings} Scheduled Meeting(s)</li>
                                        <li>{checkData.counts.calendarEvents} Calendar Event(s) & Visit(s)</li>
                                    </ul>
                                </Alert>

                                <FormControl component="fieldset" fullWidth sx={{ mb: 3 }}>
                                    <FormLabel component="legend" sx={{ fontWeight: "bold", mb: 1 }}>Resolution Method</FormLabel>
                                    <RadioGroup
                                        value={actionType}
                                        onChange={(e) => setActionType(e.target.value)}
                                    >
                                        <FormControlLabel
                                            value="unassign"
                                            control={<Radio />}
                                            label="Remove assignments (Unassign leads, open tasks, calendar events)"
                                        />
                                        <FormControlLabel
                                            value="transfer"
                                            control={<Radio />}
                                            label="Transfer assignments to another user"
                                        />
                                    </RadioGroup>
                                </FormControl>

                                {actionType === "transfer" && (
                                    <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                                        <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Select Active Staff Member</Typography>
                                        <Select
                                            value={transferTarget}
                                            onChange={(e) => setTransferTarget(e.target.value)}
                                            displayEmpty
                                        >
                                            <MenuItem value="" disabled>-- Select User --</MenuItem>
                                            {otherUsers.map((u) => (
                                                <MenuItem key={u._id} value={u._id}>
                                                    {u.name} ({u.designation || u.systemRole})
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                )}
                            </Box>
                        )}
                    </Box>
                ) : (
                    <Typography variant="body2" color="error">Failed to verify user status. Please try again.</Typography>
                )}
            </DialogContent>

            <DialogActions sx={{ p: 2, borderTop: "1px solid #e5e7eb" }}>
                <Button onClick={onClose} variant="outlined" disabled={loading}>Cancel</Button>
                <Button
                    onClick={handleConfirm}
                    variant="contained"
                    color="error"
                    disabled={checking || !checkData || loading}
                    startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}
                >
                    {loading ? "Deleting..." : "Confirm Delete"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
