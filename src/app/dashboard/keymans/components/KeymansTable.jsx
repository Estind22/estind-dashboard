"use client";

import React from "react";
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, TablePagination, Chip, Tooltip
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import TableSkeleton2 from "@/components/shared/TableSkeleton2";
import { formatDateWithTime, formatRelativeTime } from "@/lib/services/dateFormat";

export default function KeymansTable({
  apiData,
  onPageChange,
  limit,
  setLimit,
  dataLoading,
  onEdit,
  onDelete
}) {
  const usersList = Array.isArray(apiData?.users) ? apiData.users : [];
  const columnsCount = 8;

  return (
    <div>
      <TableContainer>
        <Table stickyHeader sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow>
              <TableCell>Sr No</TableCell>
              <TableCell>Unique ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>City</TableCell>
              <TableCell>Created At</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          {dataLoading ? (
            <TableSkeleton2 rows={5} columns={columnsCount} />
          ) : (
            <TableBody>
              {usersList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columnsCount} align="center" sx={{ py: 8, color: "text.secondary" }}>
                    No keymans found.
                  </TableCell>
                </TableRow>
              ) : (
                usersList.map((u, index) => (
                  <TableRow hover key={u._id}>
                    <TableCell>
                      {(apiData?.pagination?.page - 1) * apiData?.pagination?.limit + index + 1}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold">{u?.uniqueId || "-"}</TableCell>
                    <TableCell>{u?.name || "-"}</TableCell>
                    <TableCell>{u?.email || "-"}</TableCell>
                    <TableCell>{u?.phoneNo || "-"}</TableCell>
                    <TableCell>
                      <Chip
                        label={u?.city?.name || "Unassigned"}
                        size="small"
                        color={u?.city ? "primary" : "default"}
                        variant={u?.city ? "filled" : "outlined"}
                      />
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col">
                        <Tooltip title={formatDateWithTime(u?.createdAt) || ""} arrow>
                          <span className="text-sm font-medium">{formatRelativeTime(u?.createdAt) || "-"}</span>
                        </Tooltip>
                        <span className="text-xs text-gray-400">created</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={u?.active ? "Active" : "Inactive"}
                        size="small"
                        sx={{
                          backgroundColor: u?.active ? "#059669" : "#9ca3af",
                          color: "#fff",
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>

                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-1">
                        <IconButton size="small" color="primary" onClick={() => onEdit && onEdit(u)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => onDelete && onDelete(u)}>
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
        count={apiData?.totalCount || 0}
        page={(apiData?.pagination?.page || 1) - 1}
        onPageChange={(e, p) => onPageChange(p + 1)}
        rowsPerPage={limit}
        rowsPerPageOptions={[5, 10, 25, 50]}
        onRowsPerPageChange={(e) => setLimit(parseInt(e.target.value, 10))}
      />
    </div>
  );
}
