import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack
} from "@mui/material";

export default function StatusUpdateDialog({
  open,
  onClose,
  updating,
  selectedItemId,
  newOrderStatus,
  setNewOrderStatus,
  newPaymentStatus,
  setNewPaymentStatus,
  onSave
}) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle fontWeight="bold">Update Booking Parameters</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={3} sx={{ pt: 1 }}>
          {/* If specific item is selected, allow updating its orderStatus */}
          {selectedItemId && (
            <FormControl size="small" fullWidth>
              <InputLabel>Order Status</InputLabel>
              <Select
                value={newOrderStatus}
                label="Order Status"
                onChange={(e) => setNewOrderStatus(e.target.value)}
              >
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Accepted">Accepted</MenuItem>
                <MenuItem value="In Progress">In Progress</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
          )}

          {/* Always allow updating parent order paymentStatus, unless a specific item is selected */}
          {!selectedItemId && (
            <FormControl size="small" fullWidth>
              <InputLabel>Payment Status</InputLabel>
              <Select
                value={newPaymentStatus}
                label="Payment Status"
                onChange={(e) => setNewPaymentStatus(e.target.value)}
              >
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Paid">Paid</MenuItem>
                <MenuItem value="Failed">Failed</MenuItem>
              </Select>
            </FormControl>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 3, gap: 1 }}>
        <Button onClick={onClose} disabled={updating} variant="outlined">
          Cancel
        </Button>
        <Button
          onClick={onSave}
          disabled={updating}
          variant="contained"
          sx={{ bgcolor: "black", "&:hover": { bgcolor: "zinc-900" } }}
        >
          {updating ? "Saving..." : "Save Changes"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
