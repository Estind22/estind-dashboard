"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Box, Typography, Stack
} from "@mui/material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { Reorder } from "framer-motion";
import { useGroups } from "@/hooks/useGroups";

export default function ReorderGroupsDialog({ open, onClose, cityId, currentGroups = [] }) {
  const { reorderGroups } = useGroups();
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (open) {
      const sorted = [...currentGroups].sort((a, b) => (a.sequence || 0) - (b.sequence || 0));
      setItems(sorted);
    }
  }, [open, currentGroups]);

  const handleSave = () => {
    const orderPayload = items.map((item, idx) => ({
      id: item._id,
      sequence: idx + 1
    }));

    reorderGroups.mutate({ order: orderPayload }, {
      onSuccess: () => {
        onClose();
      }
    });
  };

  const isPending = reorderGroups.isPending;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle fontWeight="bold">
        Manage Groups Display Order
      </DialogTitle>
      
      <DialogContent dividers>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Drag and drop items to reorder how they are displayed on the home screen.
        </Typography>

        {items.length === 0 ? (
          <Box sx={{ py: 4, textAlign: "center", color: "text.secondary" }}>
            No active groups registered for this city to reorder.
          </Box>
        ) : (
          <Box sx={{ border: 1, borderColor: "divider", borderRadius: 1, overflow: "hidden", bgcolor: "background.paper" }}>
            <Reorder.Group axis="y" values={items} onReorder={setItems} style={{ listStyleType: "none", padding: 0, margin: 0 }}>
              {items.map((item, index) => (
                <Reorder.Item
                  key={item._id}
                  value={item}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 16px",
                    borderBottom: index < items.length - 1 ? "1px solid rgba(0, 0, 0, 0.12)" : "none",
                    backgroundColor: "#fff",
                    cursor: "grab"
                  }}
                >
                  <Stack direction="row" spacing={2} alignItems="center">
                    {/* Drag Handle & Serial Number */}
                    <DragIndicatorIcon sx={{ color: "text.secondary" }} />
                    <Typography variant="body2" fontWeight="bold" sx={{ minWidth: 20 }}>
                      {index + 1}.
                    </Typography>
                    
                    <div>
                      <Typography variant="body1" fontWeight={600}>
                        {item.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.groupType.toUpperCase()} | Layout: {item.layoutType}
                      </Typography>
                    </div>
                  </Stack>
                </Reorder.Item>
              ))}
            </Reorder.Group>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} variant="outlined" disabled={isPending}>
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          disabled={isPending || items.length === 0}
          sx={{ bgcolor: "black", "&:hover": { bgcolor: "zinc-900" } }}
        >
          {isPending ? "Saving..." : "Save Order"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
