"use client";

import React from "react";
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, TablePagination, Chip, Tooltip
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import TableSkeleton2 from "@/components/shared/TableSkeleton2";

export default function LocalitiesTable({
  apiData,
  onPageChange,
  limit,
  setLimit,
  dataLoading = false,
  onEdit,
  onDelete,
}) {
  const localities = Array.isArray(apiData?.localities) ? apiData.localities : [];
  const totalCount = apiData?.totalCount || 0;
  const page = apiData?.pagination?.page || 1;
  const columnsCount = 6;

  return (
    <div>
      <TableContainer>
        <Table stickyHeader sx={{ minWidth: 600 }}>
          <TableHead>
            <TableRow>
              <TableCell>Sr No</TableCell>
              <TableCell>Locality Name</TableCell>
              <TableCell>Slug</TableCell>
              <TableCell>City</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          {dataLoading ? (
            <TableSkeleton2 rows={5} columns={columnsCount} />
          ) : (
            <TableBody>
              {localities.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columnsCount} align="center" sx={{ py: 8, color: "text.secondary" }}>
                    No localities found.
                  </TableCell>
                </TableRow>
              ) : (
                localities.map((locality, index) => (
                  <TableRow hover key={locality._id}>
                    <TableCell>
                      {(page - 1) * limit + index + 1}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{locality.name}</TableCell>
                    <TableCell className="font-mono text-xs">{locality.slug}</TableCell>
                    <TableCell>{locality.city?.name || "-"}</TableCell>
                    <TableCell>
                      <Chip
                        label={locality.active ? "Active" : "Inactive"}
                        size="small"
                        sx={{
                          backgroundColor: locality.active ? "#059669" : "#9ca3af",
                          color: "#fff",
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-1">
                        <IconButton size="small" color="primary" onClick={() => onEdit && onEdit(locality)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => onDelete && onDelete(locality)}>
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
