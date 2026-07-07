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

export default function BlogsTable({
  apiData,
  onPageChange,
  limit,
  setLimit,
  dataLoading,
  onEdit,
  onDelete
}) {
  const blogsList = Array.isArray(apiData?.users) ? apiData.users : (Array.isArray(apiData?.blogs) ? apiData.blogs : []); // Handle different backend formats
  const totalCount = apiData?.totalCount || 0;
  const columnsCount = 8;

  return (
    <div>
      <TableContainer>
        <Table stickyHeader sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow>
              <TableCell>Sr No</TableCell>
              <TableCell>Title</TableCell>
              <TableCell>Slug</TableCell>
              <TableCell>Author</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Active</TableCell>
              <TableCell>Created At</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          {dataLoading ? (
            <TableSkeleton2 rows={5} columns={columnsCount} />
          ) : (
            <TableBody>
              {blogsList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columnsCount} align="center" sx={{ py: 8, color: "text.secondary" }}>
                    No blogs found.
                  </TableCell>
                </TableRow>
              ) : (
                blogsList.map((blog, index) => (
                  <TableRow hover key={blog._id}>
                    <TableCell>
                      {((apiData?.pagination?.page || 1) - 1) * (apiData?.pagination?.limit || limit) + index + 1}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, maxWidth: 220, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {blog?.title || "-"}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold">{blog?.slug || "-"}</TableCell>
                    <TableCell>{blog?.author || "Admin"}</TableCell>
                    <TableCell>
                      <Chip
                        label={blog?.status === "published" ? "Published" : "Draft"}
                        size="small"
                        sx={{
                          backgroundColor: blog?.status === "published" ? "#10b981" : "#f59e0b",
                          color: "#fff",
                          fontWeight: 600,
                          textTransform: "capitalize"
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={blog?.active ? "Active" : "Inactive"}
                        size="small"
                        sx={{
                          backgroundColor: blog?.active ? "#059669" : "#9ca3af",
                          color: "#fff",
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col">
                        <Tooltip title={formatDateWithTime(blog?.createdAt) || ""} arrow>
                          <span className="text-sm font-medium">{formatRelativeTime(blog?.createdAt) || "-"}</span>
                        </Tooltip>
                        <span className="text-xs text-gray-400">created</span>
                      </div>
                    </TableCell>

                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-1">
                        <IconButton size="small" color="primary" onClick={() => onEdit && onEdit(blog)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => onDelete && onDelete(blog)}>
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
        onPageChange={(e, p) => onPageChange(p + 1)}
        rowsPerPage={limit}
        rowsPerPageOptions={[5, 10, 25, 50]}
        onRowsPerPageChange={(e) => setLimit(parseInt(e.target.value, 10))}
      />
    </div>
  );
}
