"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useState, useRef, useEffect } from "react";
import { Download, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

interface ImageViewerProps {
  src: string;
  onDownload?: () => void;
  onReset?: () => void;
}

export default function ImageViewer({
  src,
  onDownload,
  onReset,
}: ImageViewerProps) {
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.25, 0.25));
  };

  const handleResetZoom = () => {
    setZoom(1);
  };

  const handleDownload = () => {
    if (onDownload) {
      onDownload();
    } else {
      // Default download behavior
      const link = document.createElement('a');
      link.href = src;
      link.download = `generated-image-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  // Apply zoom transform using ref to avoid inline styles
  useEffect(() => {
    if (imageRef.current) {
      imageRef.current.style.transform = `scale(${zoom})`;
      imageRef.current.style.transformOrigin = 'center';
    }
  }, [zoom]);

  return (
  <div className="w-full max-w-4xl mx-auto mb-40 md:mb-48">
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-purple-50 rounded-3xl blur-xl opacity-60"></div>
        <div className="relative bg-white/60 backdrop-blur-sm border border-white/50 rounded-3xl overflow-hidden shadow-2xl">
          {/* Image Container */}
          <div
            className={`relative ${
              isFullscreen
                ? 'fixed inset-0 z-50 bg-black overflow-auto'
                : // Constrain viewer height so it never hides behind the fixed Composer
                  'overflow-auto max-h-[calc(100vh-220px)] md:max-h-[calc(100vh-260px)]'
            }`}
            onClick={isFullscreen ? toggleFullscreen : undefined}
          >
            <div className={`${isFullscreen ? 'min-h-screen' : ''} w-full flex items-center justify-center p-4`}>
              <img
                ref={imageRef}
                src={src}
                alt="Generated image"
                className={`max-w-full ${
                  isFullscreen
                    ? 'max-h-[98vh]'
                    : 'max-h-[calc(100vh-240px)] md:max-h-[calc(100vh-280px)]'
                } h-auto w-auto object-contain transition-transform duration-200 ${
                  isFullscreen ? 'cursor-zoom-out' : 'cursor-zoom-in'
                }`}
                onClick={!isFullscreen ? toggleFullscreen : undefined}
              />
            </div>
          </div>

          {/* Controls placed BELOW the image */}
          {!isFullscreen && (
            <div className="p-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl blur-lg opacity-60"></div>
                <div className="relative bg-white/80 backdrop-blur-md border border-white/50 rounded-2xl p-4 shadow-xl">
                  <div className="flex items-center justify-between gap-4">
                    {/* Zoom Controls */}
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handleZoomOut}
                        disabled={zoom <= 0.25}
                        className="p-2.5 rounded-xl bg-white/60 border border-gray-200 hover:bg-white/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                        title="Zoom out"
                      >
                        <ZoomOut className="w-4 h-4 text-gray-600" />
                      </button>

                      <span className="text-sm font-semibold min-w-[60px] text-center text-gray-700 px-3 py-1 bg-white/50 rounded-lg">
                        {Math.round(zoom * 100)}%
                      </span>

                      <button
                        type="button"
                        onClick={handleZoomIn}
                        disabled={zoom >= 3}
                        className="p-2.5 rounded-xl bg-white/60 border border-gray-200 hover:bg-white/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                        title="Zoom in"
                      >
                        <ZoomIn className="w-4 h-4 text-gray-600" />
                      </button>

                      <button
                        type="button"
                        onClick={handleResetZoom}
                        className="p-2.5 rounded-xl bg-white/60 border border-gray-200 hover:bg-white/80 transition-all duration-200"
                        title="Reset zoom"
                      >
                        <RotateCcw className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-3">
                      {onReset && (
                        <button
                          type="button"
                          onClick={onReset}
                          className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white/60 border border-gray-200 hover:bg-white/80 rounded-xl transition-all duration-200"
                        >
                          Generate New
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={handleDownload}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                      >
                        <Download className="w-4 h-4" />
                        Download
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Fullscreen Exit Hint */}
          {isFullscreen && (
            <div className="absolute top-6 right-6 bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-xl text-sm font-medium shadow-lg">
              Click to exit fullscreen
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
