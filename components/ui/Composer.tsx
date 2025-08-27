"use client";

import React from "react";
import {
  Upload,
  Wand2,
  Plus,
  ArrowRight,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import NextImage from "next/image";
import ModelSelector from "@/components/ui/ModelSelector";

interface ComposerProps {
  prompt: string;
  setPrompt: (value: string) => void;

  selectedModel: string;
  setSelectedModel: (model: string) => void;

  canStart: boolean;
  isGenerating: boolean;
  startGeneration: () => void;

  showImageTools: boolean;
  setShowImageTools: React.Dispatch<React.SetStateAction<boolean>>;

  imagePrompt: string;
  setImagePrompt: (value: string) => void;

  imagenBusy: boolean;
  onPickImage: (e: React.ChangeEvent<HTMLInputElement>) => void;
  generateWithImagen: () => Promise<void> | void;

  imageFile: File | null;
  generatedImage: string | null;

  resetAll: () => void;

  // Enhance functionality
  isEnhancing: boolean;
  enhancePrompt: () => Promise<void>;
}

const Composer: React.FC<ComposerProps> = ({
  prompt,
  setPrompt,
  selectedModel,
  setSelectedModel,
  canStart,
  isGenerating,
  startGeneration,
  showImageTools,
  setShowImageTools,
  imagePrompt,
  setImagePrompt,
  imagenBusy,
  onPickImage,
  generateWithImagen,
  imageFile,
  generatedImage,
  resetAll,
  isEnhancing,
  enhancePrompt,
}) => {
  const [isDragging, setIsDragging] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleOpenFileDialog = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      onPickImage({
        target: { files },
      } as unknown as React.ChangeEvent<HTMLInputElement>);
    }
  };

  const handleReset = () => {
    resetAll();
    setShowImageTools(false);
  };

  // Close the image tools panel when a generation is triggered
  const handleGenerateWithImagen = async () => {
    // Close immediately on click
    setShowImageTools(false);
    await generateWithImagen();
  };

  const handleStartGeneration = () => {
    // Close immediately on click
    setShowImageTools(false);
    startGeneration();
  };

  return (
    <div className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-30 w-[min(100%,48rem)] px-4 pointer-events-none">
      {/* re-enable interactions inside */}
      <div className="pointer-events-auto">
      {showImageTools && (
        <div className="mb-4 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl blur-xl opacity-60"></div>
          <div className="relative bg-white/70 backdrop-blur-md border border-white/60 rounded-2xl p-5 shadow-xl">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <div
                  className={`rounded-xl border-2 border-dashed p-6 cursor-pointer transition-all duration-300 ${
                    isDragging
                      ? "bg-gradient-to-r from-blue-50 to-purple-50 border-indigo-400 scale-105"
                      : "bg-white/50 border-gray-200 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 hover:border-indigo-300"
                  }`}
                  onClick={handleOpenFileDialog}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <div className="flex items-center gap-4 text-gray-700">
                    <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl text-white">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-lg">
                        Drag & drop an image, or click to upload
                      </div>
                      <div className="text-sm text-gray-500 mt-1">
                        PNG, JPG, WEBP up to 10MB • Perfect for reference images
                      </div>
                    </div>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={onPickImage}
                    aria-label="Upload image file"
                  />
                </div>

                <div className="flex items-center gap-3 mt-4">
                  <input
                    type="text"
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                    placeholder="Describe the starting photo to generate..."
                    className="flex-1 rounded-xl bg-white/60 border border-gray-200 px-4 py-3 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all duration-200 text-gray-700"
                  />
                  <button
                    type="button"
                    onClick={handleGenerateWithImagen}
                    disabled={!imagePrompt.trim() || imagenBusy}
                    aria-busy={imagenBusy}
                    className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                      !imagePrompt.trim() || imagenBusy
                        ? "opacity-60 cursor-not-allowed bg-gray-200 text-gray-400"
                        : "bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer"
                    }`}
                  >
                    {imagenBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Wand2 className="w-4 h-4" />
                    )}
                    {imagenBusy ? "Generating" : "Generate"}
                  </button>
                </div>
            </div>
              <div className="flex items-start justify-start mt-4">
                <div className="mt-1">
                  {imageFile && (
                    <div className="inline-flex items-center gap-2 px-3 py-2 bg-white/60 border border-gray-200 rounded-lg text-sm text-gray-700">
                      <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Selected: {imageFile.name}
                    </div>
                  )}
                  {!imageFile && generatedImage && (
                    <div className="relative">
                      <NextImage
                        src={generatedImage}
                        alt="Generated"
                        width={640}
                        height={360}
                        className="max-h-48 rounded-xl border border-gray-200 w-auto h-auto shadow-lg"
                      />
                      <div className="absolute top-2 right-2 px-2 py-1 bg-white/90 backdrop-blur-sm rounded-md text-xs font-medium text-gray-700">
                        Preview
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
  <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl blur-xl opacity-60"></div>
        <div className="relative bg-white/70 backdrop-blur-md border border-white/60 rounded-2xl shadow-xl">
          <div className="flex items-center justify-between mb-6 p-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-pressed={showImageTools}
                onClick={() => setShowImageTools((s) => !s)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ${
                  showImageTools
                    ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg"
                    : "bg-white/60 text-gray-700 hover:bg-white/80 border border-gray-200"
                }`}
                title="Add reference image"
              >
                <Plus className="w-4 h-4" />
                Image
              </button>

              <button
                type="button"
                onClick={enhancePrompt}
                disabled={!prompt.trim() || isEnhancing}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ${
                  !prompt.trim() || isEnhancing
                    ? "opacity-60 cursor-not-allowed bg-gray-100 text-gray-400"
                    : "bg-white/60 text-gray-700 hover:bg-white/80 border border-gray-200 hover:border-indigo-300"
                }`}
                title="Enhance prompt with AI"
              >
                {isEnhancing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                Enhance
              </button>
            </div>

            <ModelSelector
              selectedModel={selectedModel}
              setSelectedModel={setSelectedModel}
            />
          </div>

          <div className="px-5 pb-5">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the image you want to generate... Be creative and detailed!"
              className="w-full bg-transparent focus:outline-none resize-none text-lg font-normal placeholder-gray-500 leading-relaxed min-h-[80px]"
              rows={3}
            />
            <div className="flex items-center justify-between mt-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="h-12 w-12 flex items-center justify-center bg-white/60 border border-gray-200 rounded-xl hover:bg-white/80 transition-all duration-200 group"
                  title="Reset all"
                >
                  <RotateCcw className="w-5 h-5 text-gray-600 group-hover:rotate-180 transition-transform duration-300" />
                </button>
              </div>
              <button
                type="button"
                onClick={handleStartGeneration}
                disabled={!canStart || isGenerating}
                aria-busy={isGenerating}
                className={`h-12 px-8 flex items-center gap-2 rounded-xl font-semibold transition-all duration-200 ${
                  !canStart || isGenerating
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer"
                }`}
                title="Generate image"
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <span>Generate</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Composer;
