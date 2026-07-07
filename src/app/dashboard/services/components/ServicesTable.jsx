"use client";

import React from "react";
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, TablePagination, Chip, Tooltip, Avatar
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import TableSkeleton2 from "@/components/shared/TableSkeleton2";
import { formatDateWithTime, formatRelativeTime } from "@/lib/services/dateFormat";

export default function ServicesTable({
  apiData,
  onPageChange,
  limit,
  setLimit,
  dataLoading,
  onEdit,
  onDelete,
}) {
  const services = Array.isArray(apiData?.services) ? apiData.services : [];
  const totalCount = apiData?.totalCount || 0;
  const columnsCount = 8;

  return (
    <div>
      <TableContainer>
        <Table stickyHeader sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow>
              <TableCell>Sr No</TableCell>
              <TableCell>Image</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Slug</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Subcategory</TableCell>
              <TableCell>Base Price</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Created At</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          {dataLoading ? (
            <TableSkeleton2 rows={5} columns={columnsCount} />
          ) : (
            <TableBody>
              {services.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columnsCount} align="center" sx={{ py: 8, color: "text.secondary" }}>
                    No services found.
                  </TableCell>
                </TableRow>
              ) : (
                services.map((service, index) => (
                  <TableRow hover key={service._id}>
                    <TableCell>
                      {((apiData?.pagination?.page || 1) - 1) * (apiData?.pagination?.limit || limit) + index + 1}
                    </TableCell>

                    <TableCell>
                      <Avatar
                        src={service.image || ""}
                        alt={service.name}
                        variant="rounded"
                        sx={{ width: 40, height: 40, bgcolor: "grey.200", fontSize: 16 }}
                      >
                        {service.name?.[0]?.toUpperCase()}
                      </Avatar>
                    </TableCell>

                    <TableCell sx={{ fontWeight: 600 }}>{service.name || "-"}</TableCell>

                    <TableCell className="font-mono text-xs">{service.slug || "-"}</TableCell>

                    <TableCell>{service.category?.name || "-"}</TableCell>

                    <TableCell>{service.subcategory?.name || "-"}</TableCell>

                    <TableCell sx={{ fontWeight: 500 }}>
                      ₹{service.basePrice !== undefined ? service.basePrice : 0}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={service.active ? "Active" : "Inactive"}
                        size="small"
                        sx={{
                          backgroundColor: service.active ? "#059669" : "#9ca3af",
                          color: "#fff",
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col">
                        <Tooltip title={formatDateWithTime(service?.createdAt) || ""} arrow>
                          <span className="text-sm font-medium">{formatRelativeTime(service?.createdAt) || "-"}</span>
                        </Tooltip>
                        <span className="text-xs text-gray-400">created</span>
                      </div>
                    </TableCell>

                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-1">
                        <IconButton size="small" color="primary" onClick={() => onEdit && onEdit(service)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => onDelete && onDelete(service)}>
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
        page={(apiData?.pagination?.page || 1) - 1}
        onPageChange={(_, p) => onPageChange(p + 1)}
        rowsPerPage={limit}
        rowsPerPageOptions={[5, 10, 25, 50]}
        onRowsPerPageChange={(e) => setLimit(parseInt(e.target.value, 10))}
      />
    </div>
  );
}
