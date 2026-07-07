"use client";

import React from "react";
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, TablePagination, Chip, Tooltip, Avatar, Stack
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import TableSkeleton2 from "@/components/shared/TableSkeleton2";
import { formatDateWithTime, formatRelativeTime } from "@/lib/services/dateFormat";

export default function ServiceCategoriesTable({
  apiData,
  onPageChange,
  limit,
  setLimit,
  dataLoading,
  onEdit,
  onDelete,
}) {
  const categories = Array.isArray(apiData?.categories) ? apiData.categories : [];
  const totalCount = apiData?.totalCount || 0;
  const columnsCount = 7;
  return (
    <div>
      <TableContainer>
        <Table stickyHeader sx={{ minWidth: 500 }}>
          <TableHead>
            <TableRow>
              <TableCell>Sr No</TableCell>
              <TableCell>Image</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Slug</TableCell>
              <TableCell>Available Cities</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Created At</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          {dataLoading ? (
            <TableSkeleton2 rows={5} columns={columnsCount} />
          ) : (
            <TableBody>
              {categories.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columnsCount} align="center" sx={{ py: 8, color: "text.secondary" }}>
                    No service categories found.
                  </TableCell>
                </TableRow>
              ) : (
                categories.map((cat, index) => (
                  <TableRow hover key={cat._id}>
                    <TableCell>
                      {((apiData?.pagination?.page || 1) - 1) * (apiData?.pagination?.limit || limit) + index + 1}
                    </TableCell>

                    <TableCell>
                      <Avatar
                        src={cat.image || ""}
                        alt={cat.name}
                        variant="rounded"
                        sx={{ width: 40, height: 40, bgcolor: "grey.200", fontSize: 16 }}
                      >
                        {cat.name?.[0]?.toUpperCase()}
                      </Avatar>
                    </TableCell>

                    <TableCell sx={{ fontWeight: 600 }}>{cat.name || "-"}</TableCell>

                    <TableCell className="font-mono text-xs">{cat.slug || "-"}</TableCell>

                    {/* Available Cities Chips */}
                    <TableCell>
                      <Stack direction="row" flexWrap="wrap" gap={0.5}>
                        {Array.isArray(cat.availableCities) && cat.availableCities.length > 0 ? (
                          cat.availableCities.map((city) => {
                            const isInactive = city.active !== true;
                            const label = isInactive ? `${city.name || city} (Inactive)` : (city.name || city);
                            return (
                              <Chip
                                key={city._id || city}
                                label={label}
                                size="small"
                                sx={{
                                  backgroundColor: isInactive ? "#fee2e2" : "#f1f5f9",
                                  color: isInactive ? "#991b1b" : "#334155",
                                  fontWeight: 500,
                                  fontSize: 11
                                }}
                              />
                            );
                          })
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </Stack>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={cat.active ? "Active" : "Inactive"}
                        size="small"
                        sx={{
                          backgroundColor: cat.active ? "#059669" : "#9ca3af",
                          color: "#fff",
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col">
                        <Tooltip title={formatDateWithTime(cat?.createdAt) || ""} arrow>
                          <span className="text-sm font-medium">{formatRelativeTime(cat?.createdAt) || "-"}</span>
                        </Tooltip>
                        <span className="text-xs text-gray-400">created</span>
                      </div>
                    </TableCell>

                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-1">
                        <IconButton size="small" color="primary" onClick={() => onEdit && onEdit(cat)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => onDelete && onDelete(cat)}>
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
