"use client";
import React from "react";
import { Chip } from "@mui/material";

/**
 * Residential -> Blue (info)
 * Commercial -> Green (success)
 * Industrial -> Orange (warning)
 * Land        -> Purple (secondary)
 */
const CATEGORY_CONFIG = {
  Residential: { color: "info" },
  Commercial: { color: "success" },
  Industrial: { color: "warning" },
  Land: { color: "secondary" },
};

export default function CategoryChip({ category, label, size = "small", variant = "filled", sx = {} }) {
  if (!category || category === "null") return null;

  const config = CATEGORY_CONFIG[category] || { color: "default" };

  return (
    <Chip
      label={label || category}
      size={size}
      variant={variant}
      color={config.color}
      sx={{
        height: size === "small" ? 20 : 24,
        fontSize: size === "small" ? "0.65rem" : "0.75rem",
        fontWeight: 700,
        textTransform: "uppercase",
        "&.MuiChip-filledInfo": {
          backgroundColor: "#e3f2fd",
          color: "#1976d2",
        },
        "&.MuiChip-filledSuccess": {
          backgroundColor: "#e8f5e9",
          color: "#2e7d32",
        },
        "&.MuiChip-filledWarning": {
          backgroundColor: "#fff3e0",
          color: "#ef6c00",
        },
        "&.MuiChip-filledSecondary": {
          backgroundColor: "#f3e5f5",
          color: "#7b1fa2",
        },
        ...sx
      }}
    />
  );
}
