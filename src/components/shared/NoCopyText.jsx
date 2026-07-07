"use client";
import React from "react";

export default function NoCopyText({ children, className = "" }) {
    return (
        <span
            className={className}
            style={{
                userSelect: "none",
                WebkitUserSelect: "none",
                MozUserSelect: "none",
                msUserSelect: "none",
            }}
            onCopy={(e) => e.preventDefault()}
            onCut={(e) => e.preventDefault()}
            onContextMenu={(e) => e.preventDefault()}
            onMouseDown={(e) => {
                // prevent double click highlight
                if (e.detail > 1) e.preventDefault();
            }}
        >
            {children}
        </span>
    );
}
