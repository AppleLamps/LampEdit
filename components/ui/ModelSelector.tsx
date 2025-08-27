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
    {
      id: "google/gemini-2.5-flash-image-preview:free",
      name: "Gemini 2.5 Flash Image Preview",
      provider: "Google",
      badge: "Free"
    },
    {
      id: "fal-ai/flux-pro/kontext/max",
      name: "FLUX.1 Kontext [max]",
      provider: "fal.ai",
      badge: "Pro"
    }
  ];

  const selectedModel_ = models.find(m => m.id === selectedModel) || models[0];

  return (
    <div className="relative">
      <style jsx>{`
        select option {
          padding: 12px 16px;
          background: white;
          color: #374151;
          font-weight: 500;
        }
        select option:hover {
          background: #f3f4f6;
        }
      `}</style>
      
      <div className="relative">
        <select
          aria-label="Model selector"
          value={selectedModel}
          onChange={(e) => setSelectedModel(e.target.value)}
          className="w-full pl-4 pr-20 py-3 text-sm rounded-xl bg-white/70 backdrop-blur-sm border border-gray-200/50 focus:outline-none focus:ring-2 focus:ring-indigo-400/50 focus:border-transparent appearance-none font-medium text-gray-700 cursor-pointer hover:bg-white/80 transition-all duration-200 shadow-sm hover:shadow-md"
        >
          {models.map((model) => (
            <option key={model.id} value={model.id} className="py-3 px-4">
              {model.name} ({model.provider})
            </option>
          ))}
        </select>
        
        {/* Badge indicator - positioned on the right */}
        <div className="absolute right-10 top-1/2 -translate-y-1/2 pointer-events-none">
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
            selectedModel_.badge === "Free" 
              ? "bg-green-100 text-green-700" 
              : "bg-blue-100 text-blue-700"
          }`}>
            {selectedModel_.badge}
          </span>
        </div>
        
        {/* Custom dropdown icon */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <ChevronDown className="h-4 w-4 text-gray-400" />
        </div>
      </div>
    </div>
  );
};

export default ModelSelector;
