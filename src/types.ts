export interface SongData {
  title: string;
  lyrics: string;
  styles: string;
  stylesToAvoid: string;
  suggestedTags: string;
}

export interface GenerationParams {
  mode: 'generate' | 'format';
  rawLyrics: string;
  idea: string;
  emotionalCore: string[];
  styleBlend: Record<string, number>;
  heaviness: number;
  vocalDelivery: string[];
  structure: string;
  languageIntensity: string;
  perspective: string;
  toggles: Record<string, boolean>;
  internalInstruction: string;
  customInstructions: string;
}

export const EMOTIONAL_CORES = [
  'Overwhelmed', 'Rage', 'Grief', 'Abandonment', 'Shame', 'Survival', 
  'Numbness', 'Defiance', 'Identity crisis', 'Rebuilding', 'Misunderstood darkness'
];

export const STYLE_BLENDS = [
  'Metal', 'Trapmetal', 'Dark trapmetal', 'Dark trap', 'Spoken word', 
  'Country metal', 'Industrial metal', 'Atmospheric metal', 'Acoustic darkness'
];

export const VOCAL_DELIVERIES = [
  'Clean male vocal', 'Low intimate vocal', 'Spoken word', 'Raspy melodic vocal', 
  'Shouted vocal', 'Screamed vocal', 'Layered clean and screamed vocals', 'Whispered verses with explosive choruses'
];

export const SONG_STRUCTURES = [
  'Standard verse and chorus', 'Slow build', 'Chorus first', 'Spoken-word opening', 
  'Breakdown-driven', 'No traditional chorus', 'Cinematic narrative'
];

export const LANGUAGE_INTENSITIES = [
  'Clean', 'Mild', 'Explicit', 'Unfiltered'
];

export const PERSPECTIVES = [
  'First person', 'Second person', 'Third person', 'Shifting perspective'
];

export const TOGGLE_OPTIONS = [
  'Include intro', 'Include pre-chorus', 'Include bridge', 'Include breakdown', 
  'Include outro', 'Include vocal-performance notes', 'Include instrumental cues', 
  'Prioritize memorable hook', 'Prioritize emotional storytelling', 'Preserve roughness over perfect rhyme'
];
