"use client";

import React from "react";
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, TablePagination, Chip, Box
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import TableSkeleton2 from "@/components/shared/TableSkeleton2";

export default function GroupsTable({
  apiData,
  onPageChange,
  limit,
  setLimit,
  dataLoading = false,
  onEdit,
  onDelete,
}) {
  const groups = Array.isArray(apiData?.groups) ? apiData.groups : [];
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
              <TableCell>Group Title</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Layout</TableCell>
              <TableCell>Background</TableCell>
              <TableCell>Items Count</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          {dataLoading ? (
            <TableSkeleton2 rows={5} columns={columnsCount} />
          ) : (
            <TableBody>
              {groups.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columnsCount} align="center" sx={{ py: 8, color: "text.secondary" }}>
                    No groups registered for this city.
                  </TableCell>
                </TableRow>
              ) : (
                groups.map((group, index) => {
                  const itemCount = 
                    group.groupType === "properties" ? group.properties?.length :
                    group.groupType === "projects" ? group.projects?.length :
                    group.localities?.length || 0;

                  return (
                    <TableRow hover key={group._id}>
                      <TableCell>
                        {(page - 1) * limit + index + 1}
                      </TableCell>
                      
                      <TableCell sx={{ fontWeight: 600 }}>
                        {group.title}
                        {group.active === false && (
                          <Chip label="Inactive" size="small" color="error" sx={{ ml: 1, height: 20, fontSize: 10 }} />
                        )}
                      </TableCell>
                      
                      <TableCell>
                        <Chip
                          label={group.groupType.toUpperCase()}
                          size="small"
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>
                      
                      <TableCell>{group.layoutType}</TableCell>

                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <Box sx={{ width: 20, height: 20, borderRadius: 0.5, border: 1, borderColor: "grey.300", bgcolor: group.backgroundColor }} />
                          <code>{group.backgroundColor}</code>
                        </Box>
                      </TableCell>

                      <TableCell sx={{ fontWeight: "bold" }}>
                        {itemCount} items
                      </TableCell>

                      <TableCell align="right">
                        <div className="flex items-center justify-end gap-1">
                          <IconButton size="small" color="primary" onClick={() => onEdit && onEdit(group)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton size="small" color="error" onClick={() => onDelete && onDelete(group)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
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
