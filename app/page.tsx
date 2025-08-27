"use client";

import React, { useState, useCallback, useMemo } from "react";
import Composer from "@/components/ui/Composer";
import ImageViewer from "@/components/ui/ImageViewer";

const ImageStudio: React.FC = () => {
  const [prompt, setPrompt] = useState("");
  const [selectedModel, setSelectedModel] = useState("google/gemini-2.5-flash-image-preview:free");
  const [negativePrompt, setNegativePrompt] = useState("");

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [generatedImageText, setGeneratedImageText] = useState<string>("");

  const [showImageTools, setShowImageTools] = useState(false);
  const [imagePrompt, setImagePrompt] = useState("");
  const [imagenBusy, setImagenBusy] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  // Enhance functionality
  const [isEnhancing, setIsEnhancing] = useState(false);

  const canStart = useMemo(() => {
    if (!prompt.trim()) return false;
    if (showImageTools && !(imageFile || generatedImage)) return false;
    return true;
  }, [prompt, showImageTools, imageFile, generatedImage]);

  const resetAll = () => {
    setPrompt("");
    setNegativePrompt("");
    setGeneratedImageUrl(null);
    setGeneratedImageText("");
    setImageFile(null);
    setGeneratedImage(null);
    setImagePrompt("");
    setShowImageTools(false);
  };

  const enhancePrompt = useCallback(async () => {
    if (!prompt.trim() || isEnhancing) return;

    setIsEnhancing(true);
    try {
      const response = await fetch("/api/enhance-prompt", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: prompt,
          hasImage: !!(imageFile || generatedImage)
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.success && data.enhancedPrompt) {
        setPrompt(data.enhancedPrompt);
      } else {
        console.error("Failed to enhance prompt:", data.error);
      }
    } catch (error) {
      console.error("Error enhancing prompt:", error);
    } finally {
      setIsEnhancing(false);
    }
  }, [prompt, imageFile, generatedImage, isEnhancing]);

  // Handle image file selection
  const onPickImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setGeneratedImage(null);
    }
  };

  // Generate image with Imagen (legacy function)
  const generateWithImagen = async () => {
    if (!imagePrompt.trim()) return;
    
    setImagenBusy(true);
    try {
      const form = new FormData();
      form.append("prompt", imagePrompt);

      const resp = await fetch("/api/imagen/generate", {
        method: "POST",
        body: form,
      });

      if (resp.ok) {
        const blob = await resp.blob();
        const dataUrl = URL.createObjectURL(blob);
        setGeneratedImage(dataUrl);
        setImageFile(null);
      } else {
        console.error("Failed to generate image with Imagen");
      }
    } catch (error) {
      console.error("Error generating image:", error);
    } finally {
      setImagenBusy(false);
    }
  };

  // Start image generation with OpenRouter
  const startGeneration = useCallback(async () => {
    if (!canStart) return;
    setIsGenerating(true);
    setGeneratedImageUrl(null);
    setGeneratedImageText("");

    const form = new FormData();
    form.append("prompt", prompt);
    form.append("model", selectedModel);
    if (negativePrompt) form.append("negativePrompt", negativePrompt);

    if (showImageTools) {
      if (imageFile) {
        form.append("imageFile", imageFile);
      } else if (generatedImage) {
        const [meta, b64] = generatedImage.split(",");
        const mime = meta?.split(";")?.[0]?.replace("data:", "") || "image/png";
        form.append("imageBase64", b64);
        form.append("imageMimeType", mime);
      }
    }

    // Determine which API to use based on the selected model
    let apiEndpoint = "/api/openrouter/generate";
    if (selectedModel.includes("fal-ai/flux-pro/kontext/max")) {
      apiEndpoint = "/api/fal/generate";
    } else if (selectedModel.includes("imagen")) {
      apiEndpoint = "/api/imagen/generate";
    }

    try {
      const resp = await fetch(apiEndpoint, {
        method: "POST",
        body: form,
      });
      
      const json = await resp.json();
      
      if (json.success) {
        setGeneratedImageUrl(json.imageUrl);
        setGeneratedImageText(json.text || "");
      } else {
        console.error("Generation failed:", json.error);
        alert(`Generation failed: ${json.error}`);
      }
    } catch (e) {
      console.error("Error during generation:", e);
      alert("An error occurred during generation. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  }, [
    canStart,
    prompt,
    selectedModel,
    negativePrompt,
    showImageTools,
    imageFile,
    generatedImage,
  ]);

  const downloadImage = () => {
    if (generatedImageUrl) {
      const link = document.createElement('a');
      link.href = generatedImageUrl;
      link.download = `generated-image-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 pt-8 pb-6">
        <div className="max-w-6xl mx-auto">
          <div>
            <div className="max-w-2xl mx-auto">
              <Composer
                prompt={prompt}
                setPrompt={setPrompt}
                selectedModel={selectedModel}
                setSelectedModel={setSelectedModel}
                canStart={canStart}
                isGenerating={isGenerating}
                startGeneration={startGeneration}
                showImageTools={showImageTools}
                setShowImageTools={setShowImageTools}
                imagePrompt={imagePrompt}
                setImagePrompt={setImagePrompt}
                imagenBusy={imagenBusy}
                onPickImage={onPickImage}
                generateWithImagen={generateWithImagen}
                imageFile={imageFile}
                generatedImage={generatedImage}
                resetAll={resetAll}
                isEnhancing={isEnhancing}
                enhancePrompt={enhancePrompt}
              />
            </div>

            <div className="max-w-4xl mx-auto pb-16 pt-15
            ">
              {generatedImageUrl ? (
                <div className="space-y-6">
                  <ImageViewer
                    src={generatedImageUrl}
                    onDownload={downloadImage}
                    onReset={resetAll}
                  />
                  {generatedImageText && (
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl blur-xl opacity-60"></div>
                      <div className="relative p-6 bg-white/80 backdrop-blur-sm border border-white/50 rounded-2xl shadow-lg">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                            </svg>
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900 mb-2 text-lg">
                              AI Analysis
                            </h3>
                            <p className="text-gray-700 leading-relaxed">
                              {generatedImageText}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-purple-50 rounded-3xl blur-xl opacity-60"></div>
                  <div className="relative aspect-[3/2] max-h-[600px] bg-white/40 backdrop-blur-sm border border-white/50 rounded-3xl flex items-center justify-center shadow-lg">
                    <div className="text-center">
                      <div className="relative mb-6">
                        <div className="w-20 h-20 mx-auto bg-gradient-to-r from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center shadow-inner">
                          <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        {isGenerating && (
                          <div className="absolute -top-2 -right-2">
                            <div className="w-6 h-6 bg-emerald-500 rounded-full animate-pulse flex items-center justify-center">
                              <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                            </div>
                          </div>
                        )}
                      </div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">
                        {isGenerating ? "Creating your masterpiece..." : "Your generated image will appear here"}
                      </h3>
                      <p className="text-gray-500 text-base max-w-md mx-auto leading-relaxed">
                        {isGenerating 
                          ? "Our AI is crafting something amazing for you. This usually takes just a few moments."
                          : "Enter a detailed prompt below and click generate to create your AI-powered image."
                        }
                      </p>
                      {isGenerating && (
                        <div className="mt-6">
                          <div className="flex items-center justify-center gap-1">
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:0.1s]"></div>
                            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageStudio;
