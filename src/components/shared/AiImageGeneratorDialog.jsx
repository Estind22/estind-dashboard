import React, { useState, useEffect } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Typography, IconButton, TextField, Button, CircularProgress,
    FormControl, Select, MenuItem, InputLabel
} from '@mui/material';
import {
    AutoAwesome as AutoAwesomeIcon,
    Close as CloseIcon
} from '@mui/icons-material';
import { useAi } from '@/hooks/useAi';
import toast from 'react-hot-toast';

export const AiImageGeneratorDialog = ({ open, onClose, initialPrompt, onApply }) => {
    const resolutions = [
        { label: "Landscape (1024 x 576)", w: 1024, h: 576 },
        { label: "Square (1024 x 1024)", w: 1024, h: 1024 },
        { label: "Portrait (576 x 1024)", w: 576, h: 1024 },
        { label: "SD Landscape (768 x 512)", w: 768, h: 512 },
        { label: "HD Landscape (1280 x 720)", w: 1280, h: 720 },
        { label: "Full HD (1920 x 1080)", w: 1920, h: 1080 },
        { label: "Custom", w: 0, h: 0 }
    ];

    const [preset, setPreset] = useState("Landscape (1024 x 576)");
    const [prompt, setPrompt] = useState("");
    const [width, setWidth] = useState(1024);
    const [height, setHeight] = useState(576);
    const [generatedImageUrl, setGeneratedImageUrl] = useState("");

    const handlePresetChange = (e) => {
        const selected = e.target.value;
        setPreset(selected);
        const res = resolutions.find(r => r.label === selected);
        if (res && selected !== "Custom") {
            setWidth(res.w);
            setHeight(res.h);
        }
    };

    const { optimizePromptMutation, generateImageMutation } = useAi();

    useEffect(() => {
        if (open) {
            setPrompt(initialPrompt || "");
            setGeneratedImageUrl("");
        }
    }, [open, initialPrompt]);

    const handleOptimizePrompt = async () => {
        if (!prompt) return toast.error("Please enter a description to optimize.");
        try {
            // Dynamically generate a system prompt based on the user's input context
            const dynamicSystemPrompt = `You are an expert AI image prompt engineer. Analyze the provided description to determine its subject, context, and intent. Then, generate a highly detailed, photorealistic, and visually stunning image prompt tailored perfectly to that specific subject. Focus on lighting, atmosphere, and 2k resolution quality appropriate for the context. Do not include any text, UI elements, or logos unless explicitly requested in the description. Return ONLY the optimized prompt text and nothing else.`;

            const data = await optimizePromptMutation.mutateAsync({
                description: prompt,
                systemPrompt: dynamicSystemPrompt
            });
            setPrompt(data.data.prompt);
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to optimize prompt");
        }
    };

    const handleGenerateImage = async () => {
        if (!prompt) return toast.error("Please enter a prompt");
        if (width < 100 || height < 100) return toast.error("Width and height must be at least 100px");

        try {
            const data = await generateImageMutation.mutateAsync({ prompt, width, height });
            setGeneratedImageUrl(data.data.url);
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to generate image");
        }
    };

    const handleApply = () => {
        if (!generatedImageUrl) return;

        try {
            // Convert Base64 data URL to File object
            const arr = generatedImageUrl.split(',');
            const mimeMatch = arr[0].match(/:(.*?);/);
            if (!mimeMatch) throw new Error("Invalid image format");

            const mime = mimeMatch[1];
            const bstr = atob(arr[1]);
            let n = bstr.length;
            const u8arr = new Uint8Array(n);
            while (n--) {
                u8arr[n] = bstr.charCodeAt(n);
            }

            const uniqueSuffix = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
            const file = new File([u8arr], `ai-image-${uniqueSuffix}.jpg`, { type: mime });

            onApply(file, generatedImageUrl);
            onClose();
        } catch (error) {
            console.error("Error converting Base64 to File:", error);
            toast.error("Failed to process generated image");
        }
    };

    const isLoading = optimizePromptMutation.isPending || generateImageMutation.isPending;

    return (
        <Dialog
            open={open}
            onClose={() => !isLoading && onClose()}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: { borderRadius: '2px', boxShadow: 'none' },
                className: "bg-card border border-border"
            }}
        >
            <DialogTitle sx={{ p: 0 }}>
                <div className="flex justify-between items-center p-4 border-b border-border bg-card">
                    <Typography variant="h6" className="font-bold flex items-center gap-2">
                        <AutoAwesomeIcon /> AI Image Generator
                    </Typography>
                    <IconButton onClick={onClose} size="small" disabled={isLoading} sx={{ borderRadius: '2px' }}>
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </div>
            </DialogTitle>

            <DialogContent className="p-4 bg-card space-y-4">
                <Typography variant="body2" color="text.secondary" className="mb-2 mt-2">
                    Optimize your prompt using AI, then generate a high-quality image.
                </Typography>

                <FormControl fullWidth>
                    <TextField
                        label="Image Prompt"
                        multiline
                        rows={4}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        fullWidth
                        variant="outlined"
                        disabled={isLoading}
                    />
                </FormControl>

                <div className="flex justify-end mt-2">
                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={optimizePromptMutation.isPending ? <CircularProgress size={16} /> : <AutoAwesomeIcon />}
                        onClick={handleOptimizePrompt}
                        disabled={isLoading || !prompt}
                    >
                        {optimizePromptMutation.isPending ? "Optimizing..." : "Optimize Prompt"}
                    </Button>
                </div>

                <div className="mt-4 border-t border-border pt-4 space-y-4">
                    <FormControl fullWidth size="small">
                        <InputLabel>Resolution Preset</InputLabel>
                        <Select
                            value={preset}
                            label="Resolution Preset"
                            onChange={handlePresetChange}
                            disabled={isLoading}
                        >
                            {resolutions.map(res => (
                                <MenuItem key={res.label} value={res.label}>{res.label}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    {preset === "Custom" && (
                        <div className="grid grid-cols-2 gap-4 mt-2">
                            <FormControl fullWidth>
                                <TextField
                                    label="Width (px)"
                                    type="number"
                                    value={width}
                                    onChange={(e) => setWidth(Number(e.target.value))}
                                    fullWidth
                                    size="small"
                                    variant="outlined"
                                    disabled={isLoading}
                                />
                            </FormControl>
                            <FormControl fullWidth>
                                <TextField
                                    label="Height (px)"
                                    type="number"
                                    value={height}
                                    onChange={(e) => setHeight(Number(e.target.value))}
                                    fullWidth
                                    size="small"
                                    variant="outlined"
                                    disabled={isLoading}
                                />
                            </FormControl>
                        </div>
                    )}
                </div>

                {generatedImageUrl && (
                    <div className="mt-4 border border-border rounded-sm p-2 bg-muted/20">
                        <Typography variant="caption" className="font-bold uppercase text-gray-500 mb-2 block">Generated Image Preview</Typography>
                        <img src={generatedImageUrl} alt="Generated AI Image" className="w-full h-auto rounded-sm" />
                    </div>
                )}
            </DialogContent>

            <DialogActions className="p-4 border-t border-border bg-card">
                <Button onClick={onClose} disabled={isLoading} color="inherit">
                    Cancel
                </Button>
                <Button
                    variant="outlined"
                    onClick={handleGenerateImage}
                    loadingPosition={"start"}
                    loading={isLoading}
                    disabled={isLoading || !prompt}
                    color="primary"
                >
                    {generateImageMutation.isPending ? "Generating..." : "Generate Image"}
                </Button>
                <Button
                    variant="contained"
                    color="success"
                    onClick={handleApply}
                    disabled={!generatedImageUrl || isLoading}
                >
                    Use Image
                </Button>
            </DialogActions>
        </Dialog>
    );
};
