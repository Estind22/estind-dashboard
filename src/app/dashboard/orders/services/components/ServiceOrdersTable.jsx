import React from "react";
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Stack, Typography, Chip, IconButton, Tooltip, Button
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import TableSkeleton2 from "@/components/shared/TableSkeleton2";
import { formatDateWithTime, formatRelativeTime } from "@/lib/services/dateFormat";

const getStatusColor = (status) => {
  switch (status) {
    case "Pending": return "#d97706";
    case "Accepted": return "#2563eb";
    case "In Progress": return "#4f46e5";
    case "Completed": return "#059669";
    case "Cancelled": return "#dc2626";
    default: return "#9ca3af";
  }
};

export default function ServiceOrdersTable({
  orders,
  isLoading,
  page,
  limit,
  handleOpenStatusDialog,
  onRowClick
}) {
  return (
    <TableContainer component={Paper} elevation={0}>
      <Table stickyHeader sx={{ minWidth: 650 }}>
        <TableHead sx={{ bgcolor: "grey.50" }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 800 }}>Sr No</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Order ID</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Customer Details</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>City</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Service Items & Status</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Total Price</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Payment Status</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Created At</TableCell>
            <TableCell align="right" sx={{ fontWeight: 800 }}>Actions</TableCell>
          </TableRow>
        </TableHead>

        {isLoading ? (
          <TableSkeleton2 rows={5} columns={9} />
        ) : (
          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 8, color: "text.secondary" }}>
                  No service bookings found.
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order, index) => (
                <TableRow
                  key={order._id}
                  hover
                  onClick={() => onRowClick?.(order)}
                  sx={{ cursor: "pointer" }}
                >
                  <TableCell>
                    {(page - 1) * limit + index + 1}
                  </TableCell>

                  <TableCell sx={{ fontMono: "true", fontWeight: 700 }}>
                    {order.orderId}
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2" fontWeight="700">{order.customer?.name || "-"}</Typography>
                    <Typography variant="caption" color="text.secondary">{order.customer?.phone || "-"}</Typography>
                  </TableCell>

                  <TableCell>{order.city?.name || "-"}</TableCell>

                  <TableCell>
                    <Stack spacing={1}>
                      {order.items?.map((item) => (
                        <Stack
                          key={item._id}
                          direction="row"
                          spacing={1.5}
                          alignItems="center"
                          justifyContent="space-between"
                        >
                          <Typography variant="caption" fontWeight="600">
                            {item.service?.name} (x{item.quantity})
                          </Typography>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Chip
                              size="small"
                              label={item.orderStatus}
                              sx={{
                                backgroundColor: getStatusColor(item.orderStatus),
                                color: "#fff",
                                fontWeight: 600,
                                fontSize: 9,
                                height: 18
                              }}
                            />
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenStatusDialog(order, item);
                              }}
                            >
                              <EditIcon sx={{ fontSize: 13 }} />
                            </IconButton>
                          </Stack>
                        </Stack>
                      ))}
                    </Stack>
                  </TableCell>

                  <TableCell sx={{ fontWeight: 800 }}>₹{order.total}</TableCell>

                  <TableCell>
                    <Chip
                      label={order.paymentStatus}
                      size="small"
                      sx={{
                        backgroundColor: order.paymentStatus === "Paid" ? "#059669" : order.paymentStatus === "Failed" ? "#dc2626" : "#d97706",
                        color: "#fff",
                        fontWeight: 600,
                      }}
                    />
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col">
                      <Tooltip title={formatDateWithTime(order?.createdAt) || ""} arrow>
                        <span className="text-sm font-medium">{formatRelativeTime(order?.createdAt) || "-"}</span>
                      </Tooltip>
                      <span className="text-xs text-gray-400">created</span>
                    </div>
                  </TableCell>

                  <TableCell align="right">
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenStatusDialog(order, null);
                      }}
                      sx={{ textTransform: "none", fontSize: 11, borderRadius: "6px" }}
                    >
                      Payment Setup
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        )}
      </Table>
    </TableContainer>
  );
}
