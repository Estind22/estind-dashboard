"use client";

import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  Box,
  Typography,
  Button,
  IconButton,
  Stack,
  Tooltip,
} from "@mui/material";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import TableSkeleton2 from "@/components/shared/TableSkeleton2";

export default function LegalEnquiriesTable({
  apiData,
  onPageChange,
  limit,
  setLimit,
  dataLoading,
  onManageClick,
  onDeleteClick,
  getStatusChipColor,
}) {
  const enquiries = Array.isArray(apiData?.enquiries) ? apiData.enquiries : [];
  const totalCount = apiData?.totalCount || 0;
  const page = apiData?.pagination?.page || 1;
  const columnsCount = 8;

  return (
    <div>
      <TableContainer>
        <Table stickyHeader sx={{ minWidth: 750 }}>
          <TableHead>
            <TableRow>
              <TableCell>Sr No</TableCell>
              <TableCell>Legal Service</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Contact Details</TableCell>
              <TableCell>City / Address</TableCell>
              <TableCell>Document</TableCell>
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
                    No legal support enquiries found.
                  </TableCell>
                </TableRow>
              ) : (
                enquiries.map((enq, index) => (
                  <TableRow hover key={enq._id}>
                    <TableCell>{(page - 1) * limit + index + 1}</TableCell>

                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {enq.serviceTitle}
                      </Typography>
                      {enq.notes && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          display="block"
                          sx={{ mt: 0.5, maxWidth: 240 }}
                          noWrap
                        >
                          Notes: {enq.notes}
                        </Typography>
                      )}
                      {enq.createdAt && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          {new Date(enq.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 600 }}>
                      {enq.customer?.name || "Customer User"}
                    </TableCell>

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

                    <TableCell>
                      <Typography variant="body2">{enq.cityName || "-"}</Typography>
                      {enq.propertyAddress && (
                        <Typography variant="caption" color="text.secondary" display="block" sx={{ maxWidth: 180 }} noWrap>
                          {enq.propertyAddress}
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      {enq.documentUrl ? (
                        <Chip
                          label={enq.documentName || "View Doc"}
                          size="small"
                          color="success"
                          variant="outlined"
                          icon={<OpenInNewIcon fontSize="small" />}
                          component="a"
                          href={enq.documentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          clickable
                          sx={{ maxWidth: 160 }}
                        />
                      ) : (
                        <Chip label="Not Uploaded" size="small" variant="outlined" />
                      )}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={enq.status}
                        size="small"
                        color={getStatusChipColor(enq.status)}
                      />
                    </TableCell>

                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end" alignItems="center">
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<UploadFileIcon />}
                          onClick={() => onManageClick(enq)}
                          sx={{ textTransform: "none", fontWeight: 600, whiteSpace: "nowrap" }}
                        >
                          {enq.documentUrl ? "Manage" : "Upload Doc"}
                        </Button>
                        <Tooltip title="Delete Enquiry">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => onDeleteClick(enq)}
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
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
