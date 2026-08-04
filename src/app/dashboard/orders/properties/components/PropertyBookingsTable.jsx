import React from "react";
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Typography, Chip, Tooltip, Button
} from "@mui/material";
import TableSkeleton2 from "@/components/shared/TableSkeleton2";
import { formatDateWithTime, formatRelativeTime } from "@/lib/services/dateFormat";

export default function PropertyBookingsTable({
  bookings,
  isLoading,
  page,
  limit,
  handleOpenStatusDialog
}) {
  return (
    <TableContainer component={Paper} elevation={0}>
      <Table stickyHeader sx={{ minWidth: 650 }}>
        <TableHead sx={{ bgcolor: "grey.50" }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 800 }}>Sr No</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Booking ID</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Customer Details</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Reserved Property</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Token Amount</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Payment Status</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Listing Status</TableCell>
            <TableCell sx={{ fontWeight: 800 }}>Created At</TableCell>
            <TableCell align="right" sx={{ fontWeight: 800 }}>Actions</TableCell>
          </TableRow>
        </TableHead>

        {isLoading ? (
          <TableSkeleton2 rows={5} columns={9} />
        ) : (
          <TableBody>
            {bookings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 8, color: "text.secondary" }}>
                  No property pre-bookings found.
                </TableCell>
              </TableRow>
            ) : (
              bookings.map((booking, index) => (
                <TableRow key={booking._id} hover>
                  <TableCell>
                    {(page - 1) * limit + index + 1}
                  </TableCell>

                  <TableCell sx={{ fontMono: "true", fontWeight: 700 }}>
                    {booking.bookingId}
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2" fontWeight="700">{booking.customer?.name || "-"}</Typography>
                    <Typography variant="caption" color="text.secondary">{booking.customer?.phone || "-"}</Typography>
                  </TableCell>

                  <TableCell>
                    {booking.property ? (
                      <div>
                        <Typography variant="body2" fontWeight="700" className="line-clamp-1">{booking.property.title}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          For {booking.property.listingType} • Base Price: ₹{booking.property.price?.toLocaleString("en-IN")}
                        </Typography>
                      </div>
                    ) : (
                      <Typography variant="caption" color="text.secondary" sx={{ fontStyle: "italic" }}>
                        Property listing removed
                      </Typography>
                    )}
                  </TableCell>

                  <TableCell sx={{ fontWeight: 800 }}>₹{booking.amount?.toLocaleString("en-IN")}</TableCell>

                  <TableCell>
                    <Chip
                      label={booking.paymentStatus}
                      size="small"
                      sx={{
                        backgroundColor: booking.paymentStatus === "Paid" ? "#059669" : booking.paymentStatus === "Failed" ? "#dc2626" : "#d97706",
                        color: "#fff",
                        fontWeight: 600,
                      }}
                    />
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={booking.property?.bookingStatus || "Available"}
                      size="small"
                      sx={{
                        backgroundColor:
                          booking.property?.bookingStatus === "Reserved"
                            ? "#d97706"
                            : booking.property?.bookingStatus === "Booked"
                            ? "#2563eb"
                            : "#059669",
                        color: "#fff",
                        fontWeight: 600,
                      }}
                    />
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col">
                      <Tooltip title={formatDateWithTime(booking?.createdAt) || ""} arrow>
                        <span className="text-sm font-medium">{formatRelativeTime(booking?.createdAt) || "-"}</span>
                      </Tooltip>
                      <span className="text-xs text-gray-400">created</span>
                    </div>
                  </TableCell>

                  <TableCell align="right">
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => handleOpenStatusDialog(booking)}
                      sx={{ textTransform: "none", fontSize: 11, borderRadius: "6px" }}
                    >
                      Update Status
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
