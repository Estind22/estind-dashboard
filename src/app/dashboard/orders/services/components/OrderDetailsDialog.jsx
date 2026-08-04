import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Divider,
  Typography,
  Grid2 as Grid
} from "@mui/material";
import { formatDateWithTime } from "@/lib/services/dateFormat";

export default function OrderDetailsDialog({ open, onClose, order }) {
  if (!order) return null;

  const getStatusColor = (status) => {
    switch (status) {
      case "Pending": return "text-amber-600 bg-amber-50 border-amber-200";
      case "Accepted": return "text-blue-600 bg-blue-50 border-blue-200";
      case "In Progress": return "text-indigo-600 bg-indigo-50 border-indigo-200";
      case "Completed": return "text-green-600 bg-green-50 border-green-200";
      case "Cancelled": return "text-red-600 bg-red-50 border-red-200";
      default: return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 800, fontSize: "1.25rem", pb: 1 }}>
        Order Details: <span className="font-mono text-zinc-600">{order.orderId}</span>
      </DialogTitle>
      <DialogContent dividers sx={{ py: 3 }}>
        <div className="space-y-6">
          {/* Customer & Booking Metadata Row */}
          <div>
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Customer & Booking Info</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm bg-zinc-50 p-4 rounded-xl border border-zinc-100">
              <div>
                <span className="text-xs text-zinc-400 block">Customer Name</span>
                <span className="font-bold text-zinc-800">{order.customer?.name || "-"}</span>
              </div>
              <div>
                <span className="text-xs text-zinc-400 block">Mobile Number</span>
                <span className="font-bold text-zinc-800">{order.customer?.phone || "-"}</span>
              </div>
              <div>
                <span className="text-xs text-zinc-400 block">Booked On</span>
                <span className="font-semibold text-zinc-800">
                  {formatDateWithTime(order.createdAt) || "-"}
                </span>
              </div>
            </div>
          </div>

          {/* Service Executing Address */}
          <div>
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Service Address</h4>
            <div className="text-sm bg-zinc-50 p-4 rounded-xl border border-zinc-100 space-y-2">
              {order.address ? (
                <>
                  <div className="flex gap-2 items-center">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-zinc-200 text-zinc-700">
                      {order.address.addressType || "Home"}
                    </span>
                    {order.address.isDefault && (
                      <span className="text-[9px] font-bold text-zinc-400">DEFAULT</span>
                    )}
                  </div>
                  <p className="font-semibold text-zinc-850 text-sm mt-1">{order.address.addressLine}</p>
                  {order.address.landmark && (
                    <p className="text-xs text-zinc-500">Landmark: {order.address.landmark}</p>
                  )}
                  <p className="text-xs text-zinc-600">
                    {order.city?.name || "Local City"}, {order.address.state} - {order.address.pincode}
                  </p>
                </>
              ) : (
                <span className="text-zinc-500 italic">No address details stored for this order</span>
              )}
            </div>
          </div>

          {/* Payment & Transaction Info */}
          <div>
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Payment Info</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm bg-zinc-50 p-4 rounded-xl border border-zinc-100">
              <div>
                <span className="text-xs text-zinc-400 block mb-1">Payment Status</span>
                <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${
                  order.paymentStatus === "Paid" ? "bg-green-50 text-green-700 border-green-200" :
                  order.paymentStatus === "Failed" ? "bg-red-50 text-red-750 border-red-250" :
                  "bg-amber-50 text-amber-700 border-amber-250"
                }`}>
                  {order.paymentStatus}
                </span>
              </div>
              <div>
                <span className="text-xs text-zinc-400 block">Total Amount</span>
                <span className="font-extrabold text-zinc-900 text-base">₹{order.total}</span>
              </div>
              <div>
                <span className="text-xs text-zinc-400 block">Razorpay Order ID</span>
                <span className="font-mono text-xs font-semibold text-zinc-800 break-all">
                  {order.paymentDetails?.razorpayOrderId || "-"}
                </span>
              </div>
              {order.paymentDetails?.razorpayPaymentId && (
                <div className="sm:col-span-2">
                  <span className="text-xs text-zinc-400 block">Razorpay Payment ID</span>
                  <span className="font-mono text-xs font-semibold text-zinc-800">
                    {order.paymentDetails.razorpayPaymentId}
                  </span>
                </div>
              )}
              {order.paymentDetails?.paidAt && (
                <div>
                  <span className="text-xs text-zinc-400 block">Paid At</span>
                  <span className="font-semibold text-zinc-800 text-xs">
                    {formatDateWithTime(order.paymentDetails.paidAt)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Itemized Services list */}
          <div>
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Services List</h4>
            <div className="space-y-3">
              {order.items?.map((item) => (
                <div key={item._id} className="flex flex-wrap justify-between items-center gap-4 p-3 bg-zinc-50 rounded-xl border border-zinc-150">
                  <div className="space-y-1">
                    <h5 className="font-bold text-sm text-zinc-900">{item.service?.name}</h5>
                    <div className="flex gap-4 text-xs text-zinc-500">
                      <span>Quantity: <strong className="text-zinc-700">{item.quantity}</strong></span>
                      <span>Booking Cost: <strong className="text-zinc-700">₹{item.priceAtBooking}</strong></span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${getStatusColor(item.orderStatus)}`}>
                    {item.orderStatus}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} variant="contained" sx={{ bgcolor: "black", "&:hover": { bgcolor: "zinc-900" } }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
