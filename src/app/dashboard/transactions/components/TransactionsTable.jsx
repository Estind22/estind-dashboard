import React from "react";
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Chip, IconButton, Tooltip
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import TableSkeleton2 from "@/components/shared/TableSkeleton2";

export default function TransactionsTable({
  transactions,
  isLoading,
  page,
  limit,
  onViewDetails
}) {
  return (
    <TableContainer component={Paper} elevation={0}>
      <Table stickyHeader sx={{ minWidth: 650 }}>
        <TableHead sx={{ bgcolor: "grey.50" }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 800 }}>Sr No</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Transaction ID</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Customer</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Type</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Amount</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Razorpay ID</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Date & Time</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
            <TableCell align="center" sx={{ fontWeight: 800 }}>Actions</TableCell>
          </TableRow>
        </TableHead>

        {isLoading ? (
          <TableSkeleton2 rows={5} columns={9} />
        ) : (
          <TableBody>
            {transactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 8, color: "text.secondary" }}>
                  No transactions recorded matching the filters.
                </TableCell>
              </TableRow>
            ) : (
              transactions.map((txn, index) => {
                let typeColor = "default";
                if (txn.type === "Service Booking") typeColor = "primary";
                else if (txn.type === "Property Booking") typeColor = "secondary";
                else if (txn.type === "Property Posting Fee") typeColor = "warning";

                return (
                  <TableRow
                    key={txn._id}
                    hover
                    onClick={() => onViewDetails(txn)}
                    sx={{ cursor: "pointer" }}
                  >
                    <TableCell>
                      {(page - 1) * limit + index + 1}
                    </TableCell>

                    <TableCell sx={{ fontMono: "true", fontWeight: 700 }}>
                      {txn.transactionId}
                    </TableCell>

                    <TableCell>
                      <div className="text-sm font-semibold text-zinc-800">{txn.customer?.name || "Customer"}</div>
                      <div className="text-xs text-zinc-500">{txn.customer?.phone || "-"}</div>
                    </TableCell>

                    <TableCell>
                      <Chip label={txn.type} size="small" color={typeColor} sx={{ fontWeight: 800, fontSize: 10 }} />
                    </TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>
                      ₹{txn.amount?.toLocaleString("en-IN")}
                    </TableCell>

                    <TableCell sx={{ fontMono: "true", fontSize: 12, color: "text.secondary" }}>
                      {txn.razorpayPaymentId}
                    </TableCell>

                    <TableCell>
                      <div className="text-sm font-medium">
                        {new Date(txn.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                      </div>
                      <div className="text-xs text-zinc-400 font-semibold">
                        {new Date(txn.createdAt).toLocaleTimeString()}
                      </div>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={txn.paymentStatus || "Paid"}
                        size="small"
                        sx={{
                          backgroundColor: "#f0fdf4",
                          color: "#166534",
                          border: "1px solid",
                          borderColor: "#bbf7d0",
                          fontWeight: 800,
                          fontSize: 10
                        }}
                      />
                    </TableCell>

                    <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                      <Tooltip title="View Details">
                        <IconButton
                          size="small"
                          onClick={() => onViewDetails(txn)}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        )}
      </Table>
    </TableContainer>
  );
}
