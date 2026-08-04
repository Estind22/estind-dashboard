"use client";

import React from "react";
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, TablePagination, Chip, Tooltip
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import TableSkeleton2 from "@/components/shared/TableSkeleton2";

export default function PropertiesTable({
  apiData,
  onPageChange,
  limit,
  setLimit,
  dataLoading = false,
  onEdit,
  onDelete,
}) {
  const properties = Array.isArray(apiData?.properties) ? apiData.properties : [];
  const totalCount = apiData?.totalCount || 0;
  const page = apiData?.pagination?.page || 1;
  const columnsCount = 10;

  return (
    <div>
      <TableContainer>
        <Table stickyHeader sx={{ minWidth: 800 }}>
          <TableHead>
            <TableRow>
              <TableCell>Sr No</TableCell>
              <TableCell>Property Title</TableCell>
              <TableCell>Location</TableCell>
              <TableCell>Listing Type</TableCell>
              <TableCell>Price / Rent</TableCell>
              <TableCell>Posted By</TableCell>
              <TableCell>Approval</TableCell>
              <TableCell>Booking Status</TableCell>
              <TableCell>Active</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          {dataLoading ? (
            <TableSkeleton2 rows={5} columns={10} />
          ) : (
            <TableBody>
              {properties.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} align="center" sx={{ py: 8, color: "text.secondary" }}>
                    No properties found.
                  </TableCell>
                </TableRow>
              ) : (
                properties.map((property, index) => (
                  <TableRow hover key={property._id}>
                    <TableCell>
                      {(page - 1) * limit + index + 1}
                    </TableCell>
                    
                    <TableCell sx={{ fontWeight: 600 }}>
                      <div>{property.title}</div>
                      <div className="text-xs text-gray-500 font-normal mt-0.5">{property.propertyType} • {property.sectorType}</div>
                    </TableCell>
                    
                    <TableCell>
                      {property.locality?.name || "-"}, {property.city?.name || "-"}
                    </TableCell>
                    
                    <TableCell>
                      <Chip
                        label={property.listingType}
                        size="small"
                        sx={{
                          backgroundColor: property.listingType === "Sale" ? "#1e3a8a" : "#1e40af",
                          color: "#fff",
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>
                    
                    <TableCell sx={{ fontWeight: 700 }}>
                      {property.listingType === "Rent"
                        ? `₹${property.rentPerMonth || property.price}/mo`
                        : `₹${property.price}`
                      }
                    </TableCell>

                    <TableCell>
                      {property.postedBy === "User" ? (
                        <Tooltip title={`Phone: ${property.ownerDetails?.phone || "N/A"}`} arrow>
                          <Chip
                            label={`User: ${property.ownerDetails?.name || "Customer"}`}
                            size="small"
                            variant="outlined"
                            sx={{ fontWeight: 550 }}
                          />
                        </Tooltip>
                      ) : (
                        <Chip
                          label="Admin"
                          size="small"
                          sx={{ backgroundColor: "#374151", color: "#fff", fontWeight: 550 }}
                        />
                      )}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={property.status || "Approved"}
                        size="small"
                        sx={{
                          backgroundColor:
                            property.status === "Pending"
                              ? "#d97706"
                              : property.status === "Rejected"
                              ? "#dc2626"
                              : "#059669",
                          color: "#fff",
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={property.bookingStatus || "Available"}
                        size="small"
                        sx={{
                          backgroundColor:
                            property.bookingStatus === "Reserved"
                              ? "#d97706"
                              : property.bookingStatus === "Booked"
                              ? "#2563eb"
                              : "#059669",
                          color: "#fff",
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={property.active ? "Active" : "Inactive"}
                        size="small"
                        sx={{
                          backgroundColor: property.active ? "#059669" : "#9ca3af",
                          color: "#fff",
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>

                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-1">
                        <IconButton size="small" color="primary" onClick={() => onEdit && onEdit(property)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => onDelete && onDelete(property)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          )}
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={totalCount}
        page={page - 1}
        onPageChange={(_, p) => onPageChange(p + 1)}
        rowsPerPage={limit}
        rowsPerPageOptions={[5, 10, 25, 50]}
        onRowsPerPageChange={(e) => setLimit(parseInt(e.target.value, 10))}
      />
    </div>
  );
}
