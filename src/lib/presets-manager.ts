
'use client';

import type { Tempo, MelodyInstrument, MusicKey, MusicScale, AutopilotStyle } from '@/app/page';

const PRESETS_STORAGE_KEY = 'ethermusic_presets';

export type PresetSettings = {
    activeTempo: Tempo;
    volumes: { melody: number; bass: number; drums: number; autopilot: number };
    effects: {
        melody: { reverb: number, delay: number };
        bass: { reverb: number, delay: number };
        drums: { reverb: number, delay: number };
        autopilot: { reverb: number, delay: number };
    };
    activePatternName: string;
    melodyInstrument: MelodyInstrument;
    musicKey: MusicKey;
    musicScale: MusicScale;
    isBassPulsating: boolean;
    isBassLatchOn: boolean;
    isAutopilotOn: boolean;
    autopilotStyle: AutopilotStyle;
};

export type Preset = {
    name: string;
    settings: PresetSettings;
};

/**
 * Retrieves all saved presets from localStorage.
 * @returns An array of Preset objects.
 */
export function getPresets(): Preset[] {
    if (typeof window === 'undefined') return [];
    try {
        const presetsJson = localStorage.getItem(PRESETS_STORAGE_KEY);
        return presetsJson ? JSON.parse(presetsJson) : [];
    } catch (error) {
        console.error("Failed to parse presets from localStorage", error);
        return [];
    }
}

/**
 * Saves a new preset or updates an existing one with the same name.
 * @param preset The Preset object to save.
 */
export function savePreset(preset: Preset): void {
    if (typeof window === 'undefined') return;
    const presets = getPresets();
    const existingIndex = presets.findIndex(p => p.name === preset.name);

    if (existingIndex > -1) {
        // Update existing preset
        presets[existingIndex] = preset;
    } else {
        // Add new preset
        presets.push(preset);
    }
    
    try {
        localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(presets));
    } catch (error) {
        console.error("Failed to save presets to localStorage", error);
    }
}

/**
 * Deletes a preset by its name.
 * @param name The name of the preset to delete.
 */
export function deletePreset(name: string): void {
    if (typeof window === 'undefined') return;
    let presets = getPresets();
    presets = presets.filter(p => p.name !== name);
    try {
        localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(presets));
    } catch (error) {
        console.error("Failed to save presets to localStorage after deletion", error);
    }
}
