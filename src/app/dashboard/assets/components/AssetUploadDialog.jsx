"use client";

import React, { useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    IconButton,
    FormControl,
    FormHelperText,
    Box,
    Chip,
    LinearProgress
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { assetSchema } from "@/lib/validations";
import { useAssets } from "@/hooks/useAssets";
import toast from "react-hot-toast";
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

function AssetUploadDialog({ open, onClose, user }) {
    const { createAsset } = useAssets();

    const [selectedFile, setSelectedFile] = useState(null);
    const [tags, setTags] = useState([]);
    const [tagInput, setTagInput] = useState("");
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const formatFileSize = (bytes) => {
        if (!bytes) return "-";
        const kb = bytes / 1024;
        if (kb < 1024) return `${kb.toFixed(1)} KB`;
        return `${(kb / 1024).toFixed(2)} MB`;
    };

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
        reset
    } = useForm({
        resolver: zodResolver(assetSchema)
    });
    const handleAddTag = (e) => {
        if (e.key === "Enter" && tagInput.trim()) {
            e.preventDefault();
            if (!tags.includes(tagInput.trim())) {
                setTags([...tags, tagInput.trim()]);
            }
            setTagInput("");
        }
    };

    const handleRemoveTag = (tag) => {
        setTags(tags.filter((t) => t !== tag));
    };

    const onSubmit = async (data) => {
        const file = data.file;
        const toastId = toast.loading("Uploading asset...");
        setIsUploading(true);
        setUploadProgress(0);

        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("name", data.name);
            formData.append("tags", JSON.stringify(tags));

            // Upload directly to backend
            await createAsset.mutateAsync(formData);

            toast.success("Asset uploaded successfully", { id: toastId });
            reset();
            setTags([]);
            setSelectedFile(null);
            onClose();
        } catch (err) {
            console.error(err);
            const errMsg = err?.response?.data?.message || err?.message || "Upload failed";
            toast.error(errMsg, { id: toastId });
        } finally {
            setIsUploading(false);
            setUploadProgress(0);
        }
    };

    return (
        <Dialog open={!!open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle className="flex items-center justify-between">
                Upload Asset
                <IconButton size="small" onClick={onClose}>
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>

            <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                <DialogContent dividers>
                    <FormControl fullWidth margin="normal" error={!!errors.name}>
                        <TextField
                            label="Asset Name"
                            {...register("name")}
                            error={!!errors.name}
                        />
                        {errors.name && (
                            <FormHelperText>{errors.name.message}</FormHelperText>
                        )}
                    </FormControl>

                    <FormControl fullWidth margin="normal">
                        <TextField
                            label="Tags"
                            placeholder="Type and press Enter"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={handleAddTag}
                        />
                        <Box className="flex gap-2 mt-2 flex-wrap">
                            {tags.map((tag) => (
                                <Chip
                                    key={tag}
                                    label={tag}
                                    onDelete={() => handleRemoveTag(tag)}
                                />
                            ))}
                        </Box>
                    </FormControl>

                    <FormControl fullWidth margin="normal" error={!!errors.file}>
                        <input
                            id="asset-file-input"
                            type="file"
                            hidden
                            accept=".pdf,.doc,.docx,.ppt,.pptx,.xlsx,.csv,image/*"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                    setValue("file", file, { shouldValidate: true });
                                    setSelectedFile(file);
                                }
                            }}
                        />

                        <label htmlFor="asset-file-input">
                            <div className=" border-2 border-dashed border-border2 rounded-xl p-7 text-center cursor-pointer bg-card2 transition-all duration-200 hover:bg-card hover:border-border2">
                                {!selectedFile ? (
                                    <>
                                        <CloudUploadIcon sx={{ fontSize: 36, color: "#9CA3AF", mb: 1 }} />

                                        <p className="text-sm font-medium">
                                            Click to upload file
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            PDF DOC PPT XLS Images up to 20 MB
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <p className="text-sm font-semibold ">
                                            {selectedFile.name}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            {formatFileSize(selectedFile.size)} • {selectedFile.type}
                                        </p>
                                        <p className="text-xs text-blue-600 mt-2">
                                            Click to change file
                                        </p>
                                    </>
                                )}
                            </div>
                        </label>

                        {errors.file && (
                            <FormHelperText>{errors.file.message}</FormHelperText>
                        )}
                    </FormControl>


                    {uploadProgress > 0 && (
                        <Box mt={2}>
                            <LinearProgress variant="determinate" value={uploadProgress} />
                            <p className="text-xs text-gray-500 mt-1">
                                Uploading {uploadProgress}%
                            </p>
                        </Box>
                    )}
                </DialogContent>

                <DialogActions>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button
                        variant="contained"
                        type="submit"
                        disabled={isUploading || createAsset.isPending}
                        loading={isUploading || createAsset.isPending}
                        sx={{ textTransform: "capitalize" }}
                    >
                        Upload
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}

export default AssetUploadDialog;
