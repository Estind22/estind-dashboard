// components/shared/DateRangePicker.jsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import {
    Box,
    IconButton,
    Popover,
    Button,
    Stack,
    Typography,
    Divider,
} from "@mui/material";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import {
    startOfMonth,
    endOfMonth,
    startOfYear,
    endOfYear,
    subDays,
    addDays,
    formatISO,
} from "date-fns";

/**
 * DateRangePicker
 *
 * props:
 * - value: { start: Date | null, end: Date | null } (optional controlled)
 * - onChange: fn({ start: Date|null, end: Date|null }) called when Apply pressed or preset selected
 * - anchorSx: sx for the icon container (optional)
 * - presetAutoApply: boolean — if true then clicking preset will immediately call onChange and close popover (default true)
 *
 * Usage:
 * <DateRangePicker onChange={({start,end}) => fetch({ start: iso(start), end: iso(end) })} />
 *
 * NOTE: this component uses AdapterDateFns; ensure package @mui/x-date-pickers and date-fns are installed.
 */

export default function DateRangePicker({
    value,
    onChange,
    anchorSx = {},
    presetAutoApply = true,
}) {
    const anchorRef = useRef(null);
    const [open, setOpen] = useState(false);

    // internal state if uncontrolled
    const [internalStart, setInternalStart] = useState(null);
    const [internalEnd, setInternalEnd] = useState(null);

    // If controlled value present, use it; otherwise internal state
    const start = value?.start ?? internalStart;
    const end = value?.end ?? internalEnd;

    // sync internal state when controlled value changes (so UI shows correct)
    useEffect(() => {
        if (value) {
            setInternalStart(value.start ?? null);
            setInternalEnd(value.end ?? null);
        }
    }, [value]);

    const openPopover = () => setOpen(true);
    const closePopover = () => setOpen(false);

    const handleApply = () => {
        if (onChange) onChange({ start: start ?? null, end: end ?? null });
        closePopover();
    };

    const handleClear = () => {
        setInternalStart(null);
        setInternalEnd(null);
        if (onChange) onChange({ start: null, end: null });
        closePopover();
    };

    // helper to set internal state and optionally auto-apply
    const setRange = (s, e, autoApply = presetAutoApply) => {
        setInternalStart(s);
        setInternalEnd(e);
        if (autoApply && onChange) {
            onChange({ start: s ?? null, end: e ?? null });
        }
        if (autoApply) closePopover();
    };

    // compute preset ranges (IST timezone not explicitly converted here — using local machine dates)
    const today = new Date();
    const presets = [
        { key: "today", label: "Today", range: [today, today] },
        { key: "last7", label: "Last 7 days", range: [subDays(today, 6), today] },
        { key: "last15", label: "Last 15 days", range: [subDays(today, 14), today] },
        { key: "thisMonth", label: "This month", range: [startOfMonth(today), endOfMonth(today)] },
        { key: "last30", label: "Last 30 days", range: [subDays(today, 29), today] },
        { key: "thisYear", label: "This year", range: [startOfYear(today), endOfYear(today)] },
    ];

    // small display helper
    const pretty = (d) => (d ? d.toLocaleDateString() : "—");

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Box sx={{ display: "inline-flex", alignItems: "center", ...anchorSx }}>
                <IconButton
                    ref={anchorRef}
                    onClick={openPopover}
                    size="small"
                    aria-label="Choose date range"
                    sx={{ borderRadius: 1, border: "1px solid rgba(0,0,0,0.08)", p: 1 }}
                >
                    <CalendarTodayIcon />
                </IconButton>
            </Box>

            <Popover
                open={open}
                anchorEl={anchorRef.current}
                onClose={closePopover}
                anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
                transformOrigin={{ vertical: "top", horizontal: "left" }}
                elevation={4}
                sx={{ p: 2 }}
            >
                <Box sx={{ display: "flex", gap: 2, minWidth: 520, p: 1 }}>
                    {/* calendars column */}
                    <Box sx={{ minWidth: 300 }}>
                        <Typography variant="subtitle2" sx={{ mb: 1 }}>Select Range</Typography>
                        <Stack spacing={1}>
                            <DatePicker
                                label="From"
                                value={start}
                                onChange={(newVal) => setInternalStart(newVal)}
                                renderInput={(params) => <params.TextField {...params} />}
                            />
                            <DatePicker
                                label="To"
                                value={end}
                                onChange={(newVal) => setInternalEnd(newVal)}
                                renderInput={(params) => <params.TextField {...params} />}
                            />
                            <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
                                <Button size="small" variant="outlined" onClick={() => setRange(start, end, false)}>Set</Button>
                                <Button size="small" onClick={handleApply} variant="contained">Apply</Button>
                                <Button size="small" color="error" onClick={handleClear}>Clear</Button>
                            </Box>
                            <Box sx={{ mt: 1 }}>
                                <Typography variant="caption" color="text.secondary">
                                    Selected: {pretty(start)} — {pretty(end)}
                                </Typography>
                            </Box>
                        </Stack>
                    </Box>

                    <Divider orientation="vertical" flexItem />

                    {/* presets column */}
                    <Box sx={{ width: 180 }}>
                        <Typography variant="subtitle2" sx={{ mb: 1 }}>Quick Ranges</Typography>
                        <Stack spacing={1}>
                            {presets.map((p) => (
                                <Button
                                    key={p.key}
                                    size="small"
                                    variant="outlined"
                                    onClick={() => setRange(p.range[0], p.range[1], true)}
                                    sx={{ justifyContent: "flex-start", textTransform: "none" }}
                                >
                                    <Box sx={{ textAlign: "left" }}>
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{p.label}</Typography>
                                        <Typography variant="caption" color="text.secondary">{`${p.range[0].toLocaleDateString()} — ${p.range[1].toLocaleDateString()}`}</Typography>
                                    </Box>
                                </Button>
                            ))}
                        </Stack>
                    </Box>
                </Box>
            </Popover>
        </LocalizationProvider>
    );
}
