"use client";

import React, { useState } from "react";
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, TablePagination, Tooltip
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import TableSkeleton2 from "@/components/shared/TableSkeleton2";
import { formatDateWithTime, formatRelativeTime } from "@/lib/services/dateFormat";

export default function PoliciesTable({
  policies,
  dataLoading,
  onEdit
}) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const columnsCount = 6;
  const paginatedPolicies = policies.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <div>
      <TableContainer>
        <Table stickyHeader sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow>
              <TableCell>Sr No</TableCell>
              <TableCell>Policy Name</TableCell>
              <TableCell>Slug</TableCell>
              <TableCell>Heading</TableCell>
              <TableCell>Last Updated</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          {dataLoading ? (
            <TableSkeleton2 rows={5} columns={columnsCount} />
          ) : (
            <TableBody>
              {policies.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columnsCount} align="center" sx={{ py: 8, color: "text.secondary" }}>
                    No policies found.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedPolicies.map((policy, index) => (
                  <TableRow hover key={policy._id}>
                    <TableCell>
                      {page * rowsPerPage + index + 1}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{policy?.policyName || "-"}</TableCell>
                    <TableCell className="font-mono text-xs font-semibold">{policy?.slug || "-"}</TableCell>
                    <TableCell>{policy?.heading || "-"}</TableCell>
                    <TableCell>
                      {policy?.lastUpdated ? (
                        <div className="flex flex-col">
                          <Tooltip title={formatDateWithTime(policy.lastUpdated) || ""} arrow>
                            <span className="text-sm font-medium">{formatRelativeTime(policy.lastUpdated) || "-"}</span>
                          </Tooltip>
                          <span className="text-xs text-gray-400">updated</span>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-xs">-</span>
                      )}
                    </TableCell>

                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-1">
                        <IconButton size="small" color="primary" onClick={() => onEdit && onEdit(policy)}>
                          <EditIcon fontSize="small" />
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
        count={policies.length}
        page={page}
        onPageChange={(e, p) => setPage(p)}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[5, 10, 25]}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
      />
    </div>
  );
}
