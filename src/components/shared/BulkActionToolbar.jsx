"use client";
import React from "react";
import {
  Paper,
  Typography,
  Button,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  useTheme,
  alpha,
  useMediaQuery
} from "@mui/material";

export default function BulkActionToolbar({
  selectedCount,
  onCancel,
  onAction,
  isLoading,
  type = "properties" // or "projects"
}) {
  const [category, setCategory] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [propertyType, setPropertyType] = React.useState("");
  const [listingType, setListingType] = React.useState("");
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.down("md"));

  if (selectedCount === 0) return null;

  const statusOptions = type === "projects"
    ? [
      { value: "pre_launch", label: "Pre-Launch" },
      { value: "active", label: "Active" },
      { value: "under_construction", label: "Under Construction" },
      { value: "ready_to_move", label: "Ready to Move" },
      { value: "sold_out", label: "Sold Out" },
      { value: "on_hold", label: "On Hold" },
      { value: "blocked", label: "Blocked" }
    ]
    : [
      { value: "available", label: "Available" },
      { value: "on_hold", label: "On Hold" },
      { value: "token_received", label: "Token Received" },
      { value: "booked", label: "Booked" },
      { value: "sold", label: "Sold" },
      { value: "blocked", label: "Blocked" },
      { value: "Ready to Move", label: "Ready to Move" },
      { value: "rented", label: "Rented" },
      { value: "notice_period", label: "Notice Period" }
    ];

  const propertyTypeOptions = [
    { value: "plot", label: "Plot" },
    { value: "flat", label: "Flat" },
    { value: "floor", label: "Floor" },
    { value: "room", label: "Room" },
    { value: "farmhouse", label: "Farmhouse" },
    { value: "villa", label: "Villa" },
    { value: "duplex", label: "Duplex" },
    { value: "shop", label: "Shop" },
    { value: "house", label: "House" },
    { value: "green_land", label: "Green Land" },
    { value: "office", label: "Office" },
    { value: "warehouse", label: "Warehouse" },
    { value: "coworking_space", label: "Coworking Space" },
    { value: "studio_apartment", label: "Studio Apartment" },
    { value: "penthouse", label: "Penthouse" }
  ];

  const commonMenuProps = {
    disableScrollLock: true,
    anchorOrigin: {
      vertical: 'top',
      horizontal: 'left',
    },
    transformOrigin: {
      vertical: 'bottom',
      horizontal: 'left',
    },
    sx: {
      zIndex: 3000,
      '& .MuiPaper-root': {
        mb: 1,
        boxShadow: 'none',
        borderRadius: '2px',
        minWidth: 140,
        bgcolor: 'background.paper',
        backgroundImage: 'none',
        border: '1px solid',
        borderColor: 'divider'
      }
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        position: "fixed",
        bottom: { xs: 8, sm: 16, md: 24 },
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 2000,
        px: { xs: 1, sm: 1.5 },
        py: { xs: 0.75, sm: 1 },
        display: "flex",
        flexDirection: "row", // Always row for compactness as requested
        alignItems: "center",
        flexWrap: { xs: "wrap", sm: "nowrap" }, // Wrap only on very small screens
        justifyContent: "center",
        gap: { xs: 0.5, sm: 1.5 },
        borderRadius: "2px",
        border: "1px solid",
        borderColor: theme.palette.mode === 'light' ? 'primary.light' : 'divider',
        backgroundColor: alpha(theme.palette.background.paper, 0.98),
        backdropFilter: "blur(12px)",
        width: "auto",
        minWidth: { xs: "98vw", sm: "auto" },
        maxWidth: "96vw",
        boxShadow: "none"
      }}
    >
      <Box sx={{
        flexShrink: 0,
        pr: { xs: 0.5, sm: 1.5 },
        borderRight: { xs: "none", sm: "1px solid" },
        borderColor: "divider",
        display: 'flex',
        alignItems: 'center'
      }}>
        <Typography variant="caption" fontWeight={900} color="primary" sx={{
          whiteSpace: "nowrap",
          letterSpacing: '0.02em',
          fontSize: { xs: '0.75rem', sm: '0.85rem' },
          bgcolor: alpha(theme.palette.primary.main, 0.1),
          px: 1,
          py: 0.5,
          borderRadius: '2px'
        }}>
          {selectedCount} {type.toUpperCase()}
        </Typography>
      </Box>

      <Box sx={{
        display: "flex",
        alignItems: "center",
        gap: { xs: 0.5, sm: 1 },
        flexGrow: 1,
        minWidth: 0, // Allow shrinking
      }}>
        <FormControl size="small" sx={{ minWidth: { xs: 90, sm: 130 }, flexShrink: 1 }}>
          <Select
            value={category}
            displayEmpty
            onChange={(e) => setCategory(e.target.value)}
            MenuProps={commonMenuProps}
            sx={{
              borderRadius: '2px',
              fontSize: '0.875rem',
              "& .MuiSelect-select": { py: 0.75, px: 1 }
            }}
          >
            <MenuItem value="" sx={{ fontSize: '0.875rem' }}><em>Category</em></MenuItem>
            <MenuItem value="Residential" sx={{ fontSize: '0.875rem' }}>Residential</MenuItem>
            <MenuItem value="Commercial" sx={{ fontSize: '0.875rem' }}>Commercial</MenuItem>
            <MenuItem value="Industrial" sx={{ fontSize: '0.875rem' }}>Industrial</MenuItem>
            <MenuItem value="Land" sx={{ fontSize: '0.875rem' }}>Land</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: { xs: 90, sm: 130 }, flexShrink: 1 }}>
          <Select
            value={status}
            displayEmpty
            onChange={(e) => setStatus(e.target.value)}
            MenuProps={commonMenuProps}
            sx={{
              borderRadius: '2px',
              fontSize: '0.875rem',
              "& .MuiSelect-select": { py: 0.75, px: 1 }
            }}
          >
            <MenuItem value="" sx={{ fontSize: '0.875rem' }}><em>Status</em></MenuItem>
            {statusOptions.map(opt => (
              <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: '0.875rem' }}>{opt.label}</MenuItem>
            ))}
          </Select>
        </FormControl>

        {type === "properties" && (
          <>
            <FormControl size="small" sx={{ minWidth: { xs: 90, sm: 130 }, flexShrink: 1 }}>
              <Select
                value={propertyType}
                displayEmpty
                onChange={(e) => setPropertyType(e.target.value)}
                MenuProps={commonMenuProps}
                sx={{
                  borderRadius: '2px',
                  fontSize: '0.875rem',
                  "& .MuiSelect-select": { py: 0.75, px: 1 }
                }}
              >
                <MenuItem value="" sx={{ fontSize: '0.875rem' }}><em>Unit Type</em></MenuItem>
                {propertyTypeOptions.map(opt => (
                  <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: '0.875rem' }}>{opt.label}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: { xs: 90, sm: 130 }, flexShrink: 1 }}>
              <Select
                value={listingType}
                displayEmpty
                onChange={(e) => setListingType(e.target.value)}
                MenuProps={commonMenuProps}
                sx={{
                  borderRadius: '2px',
                  fontSize: '0.875rem',
                  "& .MuiSelect-select": { py: 0.75, px: 1 }
                }}
              >
                <MenuItem value="" sx={{ fontSize: '0.875rem' }}><em>Listing</em></MenuItem>
                <MenuItem value="Sell" sx={{ fontSize: '0.875rem' }}>Sell</MenuItem>
                <MenuItem value="Rent" sx={{ fontSize: '0.875rem' }}>Rent</MenuItem>
              </Select>
            </FormControl>
          </>
        )}

        <Button
          variant="contained"
          size="small"
          disabled={(!category && !status && !propertyType && !listingType) || isLoading}
          onClick={() => {
            onAction({ category, status, propertyType, listingType });
            setCategory("");
            setStatus("");
            setPropertyType("");
            setListingType("");
          }}
          sx={{
            textTransform: "none",
            fontWeight: 700,
            px: { xs: 1.5, sm: 2.5 },
            py: 0.75,
            borderRadius: '2px',
            boxShadow: 'none',
            whiteSpace: 'nowrap',
            fontSize: '0.875rem',
            minWidth: 'auto'
          }}
        >
          {isLoading ? <CircularProgress size={16} color="inherit" /> : "Update"}
        </Button>
      </Box>

      <Box sx={{
        flexShrink: 0,
        borderLeft: { xs: "none", sm: "1px solid" },
        borderColor: "divider",
        pl: { xs: 0.5, sm: 1 }
      }}>
        <Button
          size="small"
          variant="text"
          onClick={onCancel}
          disabled={isLoading}
          sx={{
            fontWeight: 700,
            color: "error.main",
            textTransform: 'none',
            fontSize: '0.8rem',
            px: 1,
            minWidth: 'auto'
          }}
        >
          Cancel
        </Button>
      </Box>
    </Paper>
  );
}
