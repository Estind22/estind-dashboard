"use client";

import React from "react";
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TablePagination, Chip, Box, Typography, FormControl, Select, MenuItem
} from "@mui/material";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import TableSkeleton2 from "@/components/shared/TableSkeleton2";

export default function EnquiriesTable({
  apiData,
  onPageChange,
  limit,
  setLimit,
  dataLoading,
  onStatusChange,
  getStatusChipColor
}) {
  const enquiries = Array.isArray(apiData?.enquiries) ? apiData.enquiries : [];
  const totalCount = apiData?.totalCount || 0;
  const page = apiData?.pagination?.page || 1;
  const columnsCount = 8;

  return (
    <div>
      <TableContainer>
        <Table stickyHeader sx={{ minWidth: 500 }}>
          <TableHead>
            <TableRow>
              <TableCell>Sr No</TableCell>
              <TableCell>Property</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Contact Details</TableCell>
              <TableCell>Locality / City</TableCell>
              <TableCell>Urgency</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          {dataLoading ? (
            <TableSkeleton2 rows={5} columns={columnsCount} />
          ) : (
            <TableBody>
              {enquiries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columnsCount} align="center" sx={{ py: 8, color: "text.secondary" }}>
                    No property enquiries found.
                  </TableCell>
                </TableRow>
              ) : (
                enquiries.map((enq, index) => (
                  <TableRow hover key={enq._id}>
                    {/* Serial Number */}
                    <TableCell>
                      {((apiData?.pagination?.page || 1) - 1) * (apiData?.pagination?.limit || limit) + index + 1}
                    </TableCell>

                    {/* Property details */}
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {enq.property?.title || "Property Details Missing"}
                      </Typography>
                      {enq.notes && (
                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5, fontStyle: "italic" }}>
                          Notes: "{enq.notes}"
                        </Typography>
                      )}
                    </TableCell>

                    {/* Customer */}
                    <TableCell sx={{ fontWeight: 600 }}>
                      {enq.customer?.name || "Customer User"}
                    </TableCell>

                    {/* Contacts info */}
                    <TableCell>
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                        {enq.customer?.phone && (
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, fontSize: "0.8rem", color: "text.secondary" }}>
                            <PhoneIcon sx={{ fontSize: 13 }} />
                            <span>{enq.customer.phone}</span>
                          </Box>
                        )}
                        {enq.customer?.email && (
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, fontSize: "0.8rem", color: "text.secondary" }}>
                            <EmailIcon sx={{ fontSize: 13 }} />
                            <span>{enq.customer.email}</span>
                          </Box>
                        )}
                      </Box>
                    </TableCell>

                    {/* Locality City */}
                    <TableCell>
                      <Typography variant="body2">
                        {enq.property?.locality?.name || "-"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {enq.city?.name || "-"}
                      </Typography>
                    </TableCell>

                    {/* Urgency */}
                    <TableCell>
                      <Chip
                        label={enq.urgency}
                        size="small"
                        color={enq.urgency === "Immediate" ? "error" : "default"}
                        variant="outlined"
                      />
                    </TableCell>

                    {/* Status badge */}
                    <TableCell>
                      <Chip
                        label={enq.status}
                        size="small"
                        color={getStatusChipColor(enq.status)}
                      />
                    </TableCell>

                    {/* Action dropdown selector */}
                    <TableCell align="right">
                      <FormControl size="small" sx={{ width: 130, "& .MuiOutlinedInput-root": { borderRadius: "7px" } }}>
                        <Select
                          value={enq.status}
                          onChange={(e) => onStatusChange(enq._id, e.target.value)}
                        >
                          <MenuItem value="New">New</MenuItem>
                          <MenuItem value="In Progress">In Progress</MenuItem>
                          <MenuItem value="Contacted">Contacted</MenuItem>
                          <MenuItem value="Booked">Booked</MenuItem>
                          <MenuItem value="Cancelled">Cancelled</MenuItem>
                        </Select>
                      </FormControl>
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
        page={(apiData?.pagination?.page || 1) - 1}
        onPageChange={(_, p) => onPageChange(p + 1)}
        rowsPerPage={limit}
        rowsPerPageOptions={[5, 10, 25, 50]}
        onRowsPerPageChange={(e) => setLimit(parseInt(e.target.value, 10))}
      />
    </div>
  );
}
