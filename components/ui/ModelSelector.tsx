import React from "react";
import { ChevronDown } from "lucide-react";

interface ModelSelectorProps {
  selectedModel: string;
  setSelectedModel: (model: string) => void;
}

const ModelSelector: React.FC<ModelSelectorProps> = ({
  selectedModel,
  setSelectedModel,
}) => {
  const models = [
    "google/gemini-2.5-flash-image-preview:free",
  ];

  const formatModelName = (model: string) => {
    if (model.includes("gemini-2.5-flash-image-preview")) return "Gemini 2.5 Flash Image Preview (Free)";
    return model;
  };

  return (
    <div className="relative flex items-center">
      <select
        aria-label="Model selector"
        value={selectedModel}
        onChange={(e) => setSelectedModel(e.target.value)}
        className="pl-4 pr-10 py-2.5 text-sm rounded-xl bg-white/60 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent appearance-none font-medium text-gray-700 cursor-pointer hover:bg-white/80 transition-all duration-200"
      >
        {models.map((model) => (
          <option key={model} value={model}>
            {formatModelName(model)}
          </option>
        ))}
      </select>
      <div className="absolute right-3 pointer-events-none">
        <ChevronDown className="h-4 w-4 text-gray-400" />
      </div>
    </div>
  );
};

export default ModelSelector;
