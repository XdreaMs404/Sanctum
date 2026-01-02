/**
 * Model Picker — Sanctum
 * 
 * Dropdown to select AI model with Sanctum branding.
 * Models locked based on plan tier.
 */

import { useState, useRef, useEffect } from 'react';
import { useStore } from '../../state/store';
import type { PlanType } from '../../state/types';

interface Model {
    id: string;
    name: string;
    icon: string;
    description: string;
    minPlan: PlanType;
}

// Sanctum-branded models
const MODELS: Model[] = [
    { id: 'general', name: 'Sanctum', icon: 'smart_toy', description: 'Fast everyday assistant', minPlan: 'free' },
    { id: 'reasoning', name: 'Sanctum Pro', icon: 'psychology', description: 'Deep reasoning & analysis', minPlan: 'plus' },
    { id: 'vision', name: 'Vision', icon: 'visibility', description: 'Image understanding', minPlan: 'plus' },
];

interface ModelPickerProps {
    selectedModel: string;
    onModelChange: (modelId: string) => void;
}

export function ModelPicker({ selectedModel, onModelChange }: ModelPickerProps) {
    const state = useStore();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const userPlan = state.subscription.plan;
    const selectedModelData = MODELS.find(m => m.id === selectedModel) ?? MODELS[0];

    const canAccessModel = (model: Model): boolean => {
        const planOrder: PlanType[] = ['none', 'free', 'plus', 'pro'];
        const userPlanIndex = planOrder.indexOf(userPlan);
        const modelMinPlanIndex = planOrder.indexOf(model.minPlan);
        return userPlanIndex >= modelMinPlanIndex;
    };

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    return (
        <div ref={dropdownRef} className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-dark/60 border border-border-dark hover:border-primary/30 text-sm text-text-dim hover:text-white transition-all duration-200"
            >
                <span className="material-symbols-outlined text-primary text-[18px]">
                    {selectedModelData.icon}
                </span>
                <span className="hidden sm:inline">{selectedModelData.name}</span>
                <span className="material-symbols-outlined text-[16px]">
                    {isOpen ? 'expand_less' : 'expand_more'}
                </span>
            </button>

            {isOpen && (
                <div className="absolute bottom-full left-0 mb-2 w-64 py-2 bg-surface-dark border border-border-dark rounded-xl shadow-2xl z-50">
                    <div className="px-3 py-2 border-b border-border-dark mb-1">
                        <span className="text-[10px] font-semibold text-text-muted uppercase tracking-wider">
                            Select Model
                        </span>
                    </div>

                    {MODELS.map((model) => {
                        const isLocked = !canAccessModel(model);

                        return (
                            <button
                                key={model.id}
                                onClick={() => {
                                    if (!isLocked) {
                                        onModelChange(model.id);
                                        setIsOpen(false);
                                    }
                                }}
                                disabled={isLocked}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 transition-colors duration-200 ${isLocked
                                    ? 'opacity-50 cursor-not-allowed'
                                    : 'hover:bg-primary/10 cursor-pointer'
                                    } ${selectedModel === model.id ? 'bg-primary/5' : ''}`}
                            >
                                <span className={`material-symbols-outlined text-[20px] ${selectedModel === model.id ? 'text-primary' : 'text-text-muted'
                                    }`}>
                                    {model.icon}
                                </span>
                                <div className="flex-1 text-left">
                                    <div className="flex items-center gap-2">
                                        <span className={`text-sm font-medium ${selectedModel === model.id ? 'text-white' : 'text-text-dim'
                                            }`}>
                                            {model.name}
                                        </span>
                                        {isLocked && (
                                            <span className="flex items-center gap-1 text-[10px] text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">
                                                <span className="material-symbols-outlined text-[12px]">lock</span>
                                                Plus
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-xs text-text-muted">{model.description}</span>
                                </div>
                                {selectedModel === model.id && (
                                    <span className="material-symbols-outlined text-primary text-[18px]">check</span>
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
