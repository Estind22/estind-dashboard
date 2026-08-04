import React, { useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  Chip, IconButton, Tooltip
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import PersonIcon from "@mui/icons-material/Person";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import PaymentIcon from "@mui/icons-material/Payment";
import ReceiptIcon from "@mui/icons-material/Receipt";
import HomeIcon from "@mui/icons-material/Home";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

export default function TransactionDetailsDialog({ open, onClose, txn }) {
  const [copiedId, setCopiedId] = useState("");

  const handleCopy = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedId(field);
    setTimeout(() => setCopiedId(""), 2000);
  };

  if (!txn) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        className: "bg-card text-foreground border border-border",
        sx: {
          borderRadius: "16px",
          boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)"
        }
      }}
    >
      <DialogTitle className="font-extrabold text-xl pb-3 pt-4 text-foreground">
        Transaction Details
      </DialogTitle>

      <DialogContent className="">
        {/* Receipt-style Amount Header */}
        <div className="text-center py-6 px-4 bg-card2 rounded-xl border border-dashed border-border mb-6">
          <span className="text-xs text-muted font-bold uppercase tracking-wider">
            Amount Paid
          </span>
          <h3 className="text-3xl font-black text-foreground my-1 tracking-tight">
            ₹{txn.amount?.toLocaleString("en-IN")}
          </h3>
          <div className="flex flex-row gap-2 justify-center items-center mt-3">
            <Chip
              label={txn.type}
              size="small"
              sx={{
                fontWeight: "bold",
                backgroundColor:
                  txn.type === "Service Booking" ? "#eff6ff" :
                    txn.type === "Property Booking" ? "#faf5ff" : "#fffbeb",
                color:
                  txn.type === "Service Booking" ? "#1e40af" :
                    txn.type === "Property Booking" ? "#6b21a8" : "#92400e",
                border: "1px solid",
                borderColor:
                  txn.type === "Service Booking" ? "#bfdbfe" :
                    txn.type === "Property Booking" ? "#e9d5ff" : "#fde68a",
                px: 0.5
              }}
            />
            <Chip
              icon={<CheckCircleIcon sx={{ fontSize: "14px !important", color: "#166534 !important" }} />}
              label={txn.paymentStatus || "Paid"}
              size="small"
              sx={{
                fontWeight: "bold",
                backgroundColor: "#f0fdf4",
                color: "#166534",
                border: "1px solid",
                borderColor: "#bbf7d0",
                px: 0.5
              }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Transaction Metadata Section */}
          <div className="col-span-2">
            <span className="text-[11px] text-muted font-extrabold uppercase tracking-wide">
              Reference Identifiers
            </span>
            <div className="border border-border rounded-xl p-4 mt-1 bg-card">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-1">
                  <span className="text-[10px] text-muted block font-bold">
                    TRANSACTION ID
                  </span>
                  <div className="flex flex-row items-center gap-1">
                    <span className="font-mono text-xs font-bold text-foreground break-all">
                      {txn.transactionId}
                    </span>
                    <Tooltip title={copiedId === "txnId" ? "Copied!" : "Copy"}>
                      <IconButton size="small" onClick={() => handleCopy(txn.transactionId, "txnId")}>
                        <ContentCopyIcon sx={{ fontSize: 13 }} className="text-muted" />
                      </IconButton>
                    </Tooltip>
                  </div>
                </div>

                <div className="col-span-1">
                  <span className="text-[10px] text-muted block font-bold">
                    RAZORPAY ID
                  </span>
                  <div className="flex flex-row items-center gap-1">
                    <span className="font-mono text-xs font-semibold text-muted break-all">
                      {txn.razorpayPaymentId}
                    </span>
                    <Tooltip title={copiedId === "rzpId" ? "Copied!" : "Copy"}>
                      <IconButton size="small" onClick={() => handleCopy(txn.razorpayPaymentId, "rzpId")}>
                        <ContentCopyIcon sx={{ fontSize: 13 }} className="text-muted" />
                      </IconButton>
                    </Tooltip>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Customer & Timestamp info */}
          <div className="col-span-1 flex flex-col">
            <div className="flex flex-row gap-2 items-center mb-1">
              <PersonIcon className="text-muted" sx={{ fontSize: 18 }} />
              <h4 className="text-sm font-extrabold text-foreground">
                Customer Details
              </h4>
            </div>
            <div className="border border-border rounded-xl p-4 flex-1 bg-card">
              <p className="text-sm font-bold text-foreground">
                {txn.customer?.name || "Customer"}
              </p>
              <span className="text-xs text-muted block mt-1">
                📞 {txn.customer?.phone || "No phone number"}
              </span>
            </div>
          </div>

          <div className="col-span-1 flex flex-col">
            <div className="flex flex-row gap-2 items-center mb-1">
              <CalendarTodayIcon className="text-muted" sx={{ fontSize: 16 }} />
              <h4 className="text-sm font-extrabold text-foreground">
                Timestamp
              </h4>
            </div>
            <div className="border border-border rounded-xl p-4 flex-1 bg-card">
              <p className="text-sm font-bold text-foreground">
                {new Date(txn.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
              </p>
              <span className="text-xs text-muted block mt-1">
                at {new Date(txn.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit" })}
              </span>
            </div>
          </div>

          {/* Reference details Section */}
          <div className="col-span-2">
            <div className="flex flex-row gap-2 items-center mb-1">
              <ReceiptIcon className="text-muted" sx={{ fontSize: 18 }} />
              <h4 className="text-sm font-extrabold text-foreground">
                Reference Details
              </h4>
            </div>

            <div className="bg-card2 p-5 rounded-xl border border-border">
              {txn.referenceModel === "Property" && txn.referenceData && (
                <div className="flex flex-col gap-2">
                  <div className="flex flex-row items-center gap-1">
                    <HomeIcon className="text-muted" sx={{ fontSize: 16 }} />
                    <span className="text-xs text-muted font-bold">
                      Listed Property
                    </span>
                  </div>
                  <p className="text-sm font-extrabold text-foreground">
                    {txn.referenceData.title}
                  </p>
                  <span className="text-xs text-muted">
                    📍 {txn.referenceData.locality?.name}, {txn.referenceData.city?.name}
                  </span>
                  <div className="border-t border-border my-2 w-full" />
                  <span className="text-xs font-bold text-green-600 dark:text-green-400">
                    Listing Price: ₹{txn.referenceData.price?.toLocaleString("en-IN")}
                  </span>
                </div>
              )}

              {txn.referenceModel === "PropertyBooking" && txn.referenceData && (
                <div className="flex flex-col gap-2">
                  <div className="flex flex-row items-center gap-1">
                    <HomeIcon className="text-muted" sx={{ fontSize: 16 }} />
                    <span className="text-xs text-muted font-bold">
                      Reserved Property Booking
                    </span>
                  </div>
                  <p className="text-sm font-extrabold text-foreground">
                    {txn.referenceData.property?.title || "Property Details"}
                  </p>
                  <div className="border-t border-border my-2 w-full" />
                  <div className="grid grid-cols-2 gap-2">
                    <div className="col-span-1">
                      <span className="text-xs text-muted block">
                        Booking Token Amount
                      </span>
                      <p className="text-sm font-bold text-foreground">
                        ₹{txn.referenceData.amount?.toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div className="col-span-1">
                      <span className="text-xs text-muted block">
                        Booking Status
                      </span>
                      <p className="text-sm font-bold text-foreground">
                        {txn.referenceData.paymentStatus}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {txn.referenceModel === "ServiceOrder" && txn.referenceData && (
                <div className="flex flex-col gap-2">
                  <div className="flex flex-row items-center gap-1">
                    <PaymentIcon className="text-muted" sx={{ fontSize: 16 }} />
                    <span className="text-xs text-muted font-bold">
                      Booked Services List
                    </span>
                  </div>
                  <p className="text-sm font-extrabold text-foreground">
                    Order ID: {txn.referenceData.orderId}
                  </p>
                  <div className="border-t border-border my-2 w-full" />
                  <span className="text-xs font-bold text-muted block mb-1">
                    Items:
                  </span>
                  <div className="flex flex-col gap-2">
                    {txn.referenceData.items?.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center bg-card border border-border rounded-lg px-3.5 py-2"
                      >
                        <span className="text-xs font-bold text-foreground">
                          {item.service?.name} (x{item.quantity})
                        </span>
                        <span className="text-xs font-extrabold text-foreground">
                          ₹{item.priceAtBooking?.toLocaleString("en-IN")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!txn.referenceData && (
                <p className="text-xs text-muted italic">
                  Reference detail records could not be resolved or were removed.
                </p>
              )}
            </div>
          </div>
        </div>
      </DialogContent>

      <DialogActions className="px-6 pb-6 pt-3">
        <Button
          onClick={onClose}
          variant="contained"
          fullWidth
          className="bg-accent text-background hover:bg-accent/90"
          sx={{
            fontWeight: 800,
            borderRadius: "10px",
            py: 1.2,
            textTransform: "none",
            fontSize: "0.95rem"
          }}
        >
          Close View
        </Button>
      </DialogActions>
    </Dialog>
  );
}
