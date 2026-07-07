"use client";
import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Tooltip,
  Checkbox,
} from "@mui/material";

import DownloadIcon from "@mui/icons-material/Download";
import DeleteIcon from "@mui/icons-material/Delete";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import ImageIcon from "@mui/icons-material/Image";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import VideoCameraBackIcon from "@mui/icons-material/VideoCameraBack";

import TableSkeleton2 from "@/components/shared/TableSkeleton2";
import {
  formatDateWithTime,
  formatRelativeTime,
} from "@/lib/services/dateFormat";
import { usePermissions } from "@/hooks/usePermissions";
import { PERMISSIONS } from "@/lib/constants";
import { MdAddCircleOutline } from "react-icons/md";

const getFileIcon = (fileType) => {
  if (fileType?.includes("pdf")) return <PictureAsPdfIcon fontSize="small" className="text-red-500" />;
  if (fileType?.includes("image")) return <ImageIcon fontSize="small" className="text-blue-500" />;
  if (fileType?.includes("video")) return <VideoCameraBackIcon fontSize="small" className="text-purple-500" />;
  return <InsertDriveFileIcon fontSize="small" className="text-gray-500" />;
};

const formatFileSize = (bytes) => {
  if (!bytes) return "-";

  const kb = bytes / 1024;
  const mb = kb / 1024;

  if (mb >= 1) {
    return `${mb.toFixed(2)} MB`;
  }

  return `${kb.toFixed(2)} KB`;
};

export default function AssetsTable({
  assets = [],
  dataLoading = false,
  user,
  onDelete,
  isPicker = false,
  isMulti = false,
  selectedAssets = [],
  onToggleSelect,
}) {
  const { checkPermission } = usePermissions();

  const showCheckboxes = isPicker && isMulti;

  const allSelected = assets.length > 0 && assets.every(a => selectedAssets.some(x => x._id === a._id));
  const someSelected = assets.length > 0 && assets.some(a => selectedAssets.some(x => x._id === a._id)) && !allSelected;

  const handleSelectAll = (checked) => {
    if (!onToggleSelect) return;
    if (checked) {
      onToggleSelect(assets, true, true);
    } else {
      onToggleSelect(assets, true, false);
    }
  };

  return (
    <TableContainer>
      <Table stickyHeader>
        <TableHead>
          <TableRow>
            {showCheckboxes && (
              <TableCell padding="checkbox">
                <Checkbox
                  size="small"
                  checked={allSelected}
                  indeterminate={someSelected}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                />
              </TableCell>
            )}
            <TableCell>Sr No</TableCell>
            <TableCell>Asset</TableCell>
            <TableCell>Tags</TableCell>
            <TableCell>Uploaded By</TableCell>
            <TableCell>Size</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>

        {dataLoading ? (
          <TableSkeleton2 rows={6} columns={showCheckboxes ? 7 : 6} />
        ) : (
          <TableBody>
            {assets.map((a, idx) => {
              const canDelete =
                user?.systemRole === "company_admin" ||
                a.uploadedBy?._id === user?._id;

              const downloadUrl = `https://treviondocs.browndevs.com/${a.r2Key}`;
              const isSelected = selectedAssets.some(x => x._id === a._id);

              return (
                <TableRow hover key={a._id} selected={isSelected}>
                  {showCheckboxes && (
                    <TableCell padding="checkbox">
                      <Checkbox
                        size="small"
                        checked={isSelected}
                        onChange={() => onToggleSelect && onToggleSelect(a)}
                      />
                    </TableCell>
                  )}
                  <TableCell>{idx + 1}</TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getFileIcon(a.fileType)}
                      <div className="flex flex-col">
                        <span className="font-medium">{a.name}</span>
                        <span className="text-xs text-gray-400">
                          {a.fileType}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    {Array.isArray(a.tags) && a.tags.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {a.tags.map((t) => (
                          <Chip
                            key={t}
                            label={t}
                            size="small"
                            variant="outlined"
                          />
                        ))}
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </TableCell>

                  {/* Uploaded By + Created merged */}
                  <TableCell>
                    <Tooltip
                      arrow
                      title={
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {a.uploadedBy?.name || "-"}
                          </span>
                          <span className="text-xs capitalize">
                            {a.uploadedBy?.systemRole?.replace("_", " ")}
                          </span>
                          <span className="text-xs mt-1">
                            {formatDateWithTime(a.createdAt)}
                          </span>
                        </div>
                      }
                    >
                      <div className="flex flex-col cursor-pointer">
                        <span className="text-sm font-medium">
                          {a.uploadedBy?.name || "-"}
                        </span>
                        <span className="text-xs text-gray-400 capitalize">
                          {formatRelativeTime(a.createdAt)}
                        </span>
                      </div>
                    </Tooltip>
                  </TableCell>

                  {/* Size Column */}
                  <TableCell>
                    <span className="text-sm">
                      {formatFileSize(a.size)}
                    </span>
                  </TableCell>

                  <TableCell align="right">
                    {isPicker ? (
                      <Tooltip title="Select Single Asset">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => {
                            const assetUrl = `https://treviondocs.browndevs.com/${a.r2Key}`;

                            window.opener.postMessage(
                              {
                                type: "ASSET_SELECTED",
                                asset: {
                                  name: a.name,
                                  url: assetUrl,
                                  fileType: a.fileType,
                                },
                              },
                              "*"
                            );

                            window.close();
                          }}
                        >
                          <MdAddCircleOutline fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    ) : (
                      <>
                        {checkPermission(PERMISSIONS.ASSETS_DOWNLOAD) && (
                          <Tooltip title="Download">
                            <IconButton
                              size="small"
                              component="a"
                              href={downloadUrl}
                              download
                            >
                              <DownloadIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}

                        {canDelete &&
                          checkPermission(PERMISSIONS.ASSETS_DELETE) && (
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => onDelete && onDelete(a)}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                      </>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        )}
      </Table>
    </TableContainer>
  );
}
