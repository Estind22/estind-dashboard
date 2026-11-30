"use client";

import React, { useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Chip,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

export default function AmenitiesSection({
  predefinedAmenities = [],
  amenitiesValue = [],
  onChange,
  disabled = false,
}) {
  const [customAmenity, setCustomAmenity] = useState("");

  const customAmenities = amenitiesValue.filter(
    (item) => !predefinedAmenities.includes(item)
  );

  const handleAddCustom = () => {
    const trimmed = customAmenity.trim();
    if (!trimmed) return;
    const exists = amenitiesValue.some(
      (item) => item.toLowerCase() === trimmed.toLowerCase()
    );
    if (!exists) {
      onChange([...amenitiesValue, trimmed]);
    }
    setCustomAmenity("");
  };

  return (
    <Box
      sx={{
        p: 2,
        border: 1,
        borderColor: "divider",
        borderRadius: 2,
        bgcolor: "background.default",
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        mb={1.5}
      >
        <Typography variant="subtitle2" fontWeight="bold">
          Amenities
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {amenitiesValue.length} selected
        </Typography>
      </Stack>

      <Stack direction="row" spacing={1} alignItems="center" mb={1.5}>
        <TextField
          size="small"
          fullWidth
          placeholder="Add custom amenity (e.g. Rooftop Lounge)"
          value={customAmenity}
          onChange={(e) => setCustomAmenity(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddCustom();
            }
          }}
          disabled={disabled}
        />
        <Button
          variant="outlined"
          size="small"
          startIcon={<AddIcon />}
          onClick={handleAddCustom}
          disabled={disabled || !customAmenity.trim()}
          sx={{ whiteSpace: "nowrap", height: 40, flexShrink: 0 }}
        >
          Add
        </Button>
      </Stack>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
        {predefinedAmenities.map((amenity) => {
          const isChecked = amenitiesValue.includes(amenity);
          return (
            <FormControlLabel
              key={amenity}
              control={
                <Checkbox
                  checked={isChecked}
                  onChange={(e) => {
                    if (e.target.checked) {
                      onChange([...amenitiesValue, amenity]);
                    } else {
                      onChange(amenitiesValue.filter((a) => a !== amenity));
                    }
                  }}
                  disabled={disabled}
                  size="small"
                />
              }
              label={<Typography variant="body2">{amenity}</Typography>}
            />
          );
        })}
      </div>

      {customAmenities.length > 0 && (
        <Box sx={{ mt: 1.5, pt: 1.5, borderTop: 1, borderColor: "divider" }}>
          <Typography
            variant="caption"
            color="text.secondary"
            display="block"
            mb={0.75}
          >
            Custom Amenities
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {customAmenities.map((amenity) => (
              <Chip
                key={amenity}
                label={amenity}
                size="small"
                color="primary"
                variant="outlined"
                onDelete={
                  disabled
                    ? undefined
                    : () => onChange(amenitiesValue.filter((a) => a !== amenity))
                }
              />
            ))}
          </Stack>
        </Box>
      )}
    </Box>
  );
}
