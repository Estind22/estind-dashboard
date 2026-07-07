"use client";

import React from "react";
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, TablePagination, Chip
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import TableSkeleton2 from "@/components/shared/TableSkeleton2";

export default function CustomersTable({
  apiData,
  onPageChange,
  limit,
  setLimit,
  dataLoading = false,
  onEdit,
  onDelete,
}) {
  const customers = Array.isArray(apiData?.customers) ? apiData.customers : [];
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
              <TableCell>Name</TableCell>
              <TableCell>Phone Number</TableCell>
              <TableCell>Date of Birth</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          {dataLoading ? (
            <TableSkeleton2 rows={5} columns={columnsCount} />
          ) : (
            <TableBody>
              {customers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columnsCount} align="center" sx={{ py: 8, color: "text.secondary" }}>
                    No customer accounts found.
                  </TableCell>
                </TableRow>
              ) : (
                customers.map((cust, index) => (
                  <TableRow hover key={cust._id}>
                    <TableCell>
                      {(page - 1) * limit + index + 1}
                    </TableCell>
                    
                    <TableCell sx={{ fontWeight: 600 }}>{cust.name}</TableCell>
                    
                    <TableCell>{cust.phone}</TableCell>
                    
                    <TableCell>
                      {cust.dob ? new Date(cust.dob).toLocaleDateString() : "-"}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={cust.active ? "Active" : "Blocked"}
                        size="small"
                        sx={{
                          backgroundColor: cust.active ? "#059669" : "#dc2626",
                          color: "#fff",
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>

                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-1">
                        <IconButton size="small" color="primary" onClick={() => onEdit && onEdit(cust)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => onDelete && onDelete(cust)}>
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
