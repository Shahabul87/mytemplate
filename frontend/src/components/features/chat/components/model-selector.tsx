/**
 * Model Selector Component - Presentation Layer
 *
 * Component for selecting AI models and providers.
 * Follows clean architecture with proper separation of concerns.
 */

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { ModelSelectorProps } from '../types/chat.types';
import { ModelProvider } from '../../../../shared/types/ai.types';

interface ModelOption {
  provider: ModelProvider;
  name: string;
  displayName: string;
  description: string;
  capabilities: string[];
}

const AVAILABLE_MODELS: ModelOption[] = [
  {
    provider: ModelProvider.OPENAI,
    name: 'gpt-4',
    displayName: 'GPT-4',
    description: 'Most capable OpenAI model for complex reasoning',
    capabilities: ['reasoning', 'coding', 'analysis', 'creativity']
  },
  {
    provider: ModelProvider.OPENAI,
    name: 'gpt-3.5-turbo',
    displayName: 'GPT-3.5 Turbo',
    description: 'Fast and efficient for most tasks',
    capabilities: ['conversation', 'coding', 'analysis']
  },
  {
    provider: ModelProvider.ANTHROPIC,
    name: 'claude-3-opus',
    displayName: 'Claude 3 Opus',
    description: 'Anthropic&apos;s most powerful model',
    capabilities: ['reasoning', 'analysis', 'coding', 'safety']
  },
  {
    provider: ModelProvider.ANTHROPIC,
    name: 'claude-3-sonnet',
    displayName: 'Claude 3 Sonnet',
    description: 'Balanced performance and speed',
    capabilities: ['conversation', 'analysis', 'coding']
  },
  {
    provider: ModelProvider.HUGGINGFACE,
    name: 'microsoft/DialoGPT-large',
    displayName: 'DialoGPT Large',
    description: 'Open-source conversational AI',
    capabilities: ['conversation', 'open-source']
  }
];

function ModelCard({
  model,
  isSelected,
  onSelect
}: {
  model: ModelOption;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <div
      className={`border rounded-lg p-4 cursor-pointer transition-all ${
        isSelected
          ? 'border-primary bg-primary/5'
          : 'border-border hover:border-primary/50 hover:bg-muted/50'
      }`}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <h4 className="font-semibold text-sm">{model.displayName}</h4>
          <p className="text-xs text-muted-foreground capitalize">
            {model.provider}
          </p>
        </div>
        {isSelected && (
          <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
            <svg
              className="w-3 h-3 text-primary-foreground"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground mb-3">
        {model.description}
      </p>

      <div className="flex flex-wrap gap-1">
        {model.capabilities.map((capability) => (
          <span
            key={capability}
            className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded-full"
          >
            {capability}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ModelSelector({
  currentProvider,
  currentModel,
  onModelChange,
  disabled = false
}: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const currentModelOption = AVAILABLE_MODELS.find(
    m => m.provider === currentProvider && m.name === currentModel
  );

  const groupedModels = AVAILABLE_MODELS.reduce((acc, model) => {
    if (!acc[model.provider]) {
      acc[model.provider] = [];
    }
    acc[model.provider].push(model);
    return acc;
  }, {} as Record<ModelProvider, ModelOption[]>);

  const handleModelSelect = (model: ModelOption) => {
    onModelChange(model.provider, model.name);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className="w-full justify-between"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm">
            {currentModelOption?.displayName || 'Select Model'}
          </span>
          {currentModelOption && (
            <span className="text-xs text-muted-foreground capitalize">
              ({currentModelOption.provider})
            </span>
          )}
        </div>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </Button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-background border rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
          <div className="p-4">
            <h3 className="font-semibold text-sm mb-4">Choose AI Model</h3>

            {Object.entries(groupedModels).map(([provider, models]) => (
              <div key={provider} className="mb-6 last:mb-0">
                <h4 className="font-medium text-sm mb-3 capitalize text-primary">
                  {provider}
                </h4>

                <div className="space-y-3">
                  {models.map((model) => (
                    <ModelCard
                      key={`${model.provider}-${model.name}`}
                      model={model}
                      isSelected={
                        model.provider === currentProvider &&
                        model.name === currentModel
                      }
                      onSelect={() => handleModelSelect(model)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Backdrop to close selector */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}