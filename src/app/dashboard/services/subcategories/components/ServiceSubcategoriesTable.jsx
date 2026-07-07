"use client";

import React from "react";
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, TablePagination,
  Chip, Tooltip, Avatar, Stack
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import TableSkeleton2 from "@/components/shared/TableSkeleton2";
import { formatDateWithTime, formatRelativeTime } from "@/lib/services/dateFormat";

export default function ServiceSubcategoriesTable({
  apiData, onPageChange, limit, setLimit, dataLoading, onEdit, onDelete,
}) {
  const subcategories = Array.isArray(apiData?.subcategories) ? apiData.subcategories : [];
  const totalCount = apiData?.totalCount || 0;
  const columnsCount = 8;

  return (
    <div>
      <TableContainer>
        <Table stickyHeader sx={{ minWidth: 600 }}>
          <TableHead>
            <TableRow>
              <TableCell>Sr No</TableCell>
              <TableCell>Image</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Slug</TableCell>
              <TableCell>Categories</TableCell>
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
              {subcategories.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columnsCount} align="center" sx={{ py: 8, color: "text.secondary" }}>
                    No subcategories found.
                  </TableCell>
                </TableRow>
              ) : (
                subcategories.map((sub, index) => (
                  <TableRow hover key={sub._id}>
                    <TableCell>
                      {((apiData?.pagination?.page || 1) - 1) * (apiData?.pagination?.limit || limit) + index + 1}
                    </TableCell>

                    <TableCell>
                      <Avatar
                        src={sub.image || ""}
                        alt={sub.name}
                        variant="rounded"
                        sx={{ width: 40, height: 40, bgcolor: "grey.200", fontSize: 16 }}
                      >
                        {sub.name?.[0]?.toUpperCase()}
                      </Avatar>
                    </TableCell>

                    <TableCell sx={{ fontWeight: 600 }}>{sub.name || "-"}</TableCell>

                    <TableCell className="font-mono text-xs">{sub.slug || "-"}</TableCell>

                    {/* Categories as chips */}
                    <TableCell>
                      <Stack direction="row" flexWrap="wrap" gap={0.5}>
                        {Array.isArray(sub.categories) && sub.categories.length > 0
                          ? sub.categories.map((cat) => {
                              const isInactive = cat.active === false;
                              const label = isInactive ? `${cat.name || cat} (Inactive)` : (cat.name || cat);
                              return (
                                <Chip
                                  key={cat._id || cat}
                                  label={label}
                                  size="small"
                                  sx={{ 
                                    backgroundColor: isInactive ? "#fee2e2" : "#e0e7ff", 
                                    color: isInactive ? "#991b1b" : "#3730a3", 
                                    fontWeight: 500, 
                                    fontSize: 11 
                                  }}
                                />
                              );
                            })
                          : <span className="text-xs text-gray-400">—</span>
                        }
                      </Stack>
                    </TableCell>

                    {/* Available Cities as chips */}
                    <TableCell>
                      <Stack direction="row" flexWrap="wrap" gap={0.5}>
                        {Array.isArray(sub.availableCities) && sub.availableCities.length > 0
                          ? sub.availableCities.map((city) => {
                              const isInactive = city.active === false;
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
                          : <span className="text-xs text-gray-400">—</span>
                        }
                      </Stack>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={sub.active ? "Active" : "Inactive"}
                        size="small"
                        sx={{
                          backgroundColor: sub.active ? "#059669" : "#fee2e2",
                          color: sub.active ? "#fff" : "#991b1b",
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col">
                        <Tooltip title={formatDateWithTime(sub?.createdAt) || ""} arrow>
                          <span className="text-sm font-medium">{formatRelativeTime(sub?.createdAt) || "-"}</span>
                        </Tooltip>
                        <span className="text-xs text-gray-400">created</span>
                      </div>
                    </TableCell>

                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-1">
                        <IconButton size="small" color="primary" onClick={() => onEdit && onEdit(sub)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => onDelete && onDelete(sub)}>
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
