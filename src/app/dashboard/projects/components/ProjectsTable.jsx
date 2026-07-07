"use client";

import React from "react";
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, TablePagination, Chip
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import TableSkeleton2 from "@/components/shared/TableSkeleton2";

export default function ProjectsTable({
  apiData,
  onPageChange,
  limit,
  setLimit,
  dataLoading = false,
  onEdit,
  onDelete,
}) {
  const projects = Array.isArray(apiData?.projects) ? apiData.projects : [];
  const totalCount = apiData?.totalCount || 0;
  const page = apiData?.pagination?.page || 1;
  const columnsCount = 7;

  return (
    <div>
      <TableContainer>
        <Table stickyHeader sx={{ minWidth: 600 }}>
          <TableHead>
            <TableRow>
              <TableCell>Sr No</TableCell>
              <TableCell>Project Name</TableCell>
              <TableCell>Developer</TableCell>
              <TableCell>Location</TableCell>
              <TableCell>Construction Status</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          {dataLoading ? (
            <TableSkeleton2 rows={5} columns={columnsCount} />
          ) : (
            <TableBody>
              {projects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columnsCount} align="center" sx={{ py: 8, color: "text.secondary" }}>
                    No projects found.
                  </TableCell>
                </TableRow>
              ) : (
                projects.map((project, index) => (
                  <TableRow hover key={project._id}>
                    <TableCell>
                      {(page - 1) * limit + index + 1}
                    </TableCell>
                    
                    <TableCell sx={{ fontWeight: 600 }}>{project.name}</TableCell>
                    
                    <TableCell>{project.developer || "Independent"}</TableCell>
                    
                    <TableCell>
                      {project.locality?.name || "-"}, {project.city?.name || "-"}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={project.constructionStatus}
                        size="small"
                        sx={{
                          backgroundColor: project.constructionStatus === "Ready to Move" ? "#059669" : "#d97706",
                          color: "#fff",
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={project.active ? "Active" : "Inactive"}
                        size="small"
                        sx={{
                          backgroundColor: project.active ? "#059669" : "#9ca3af",
                          color: "#fff",
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>

                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-1">
                        <IconButton size="small" color="primary" onClick={() => onEdit && onEdit(project)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => onDelete && onDelete(project)}>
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
