import { GenerationParams } from '../types';

function getStructureProgression(structure: string, toggles: Record<string, boolean>): string {
  const parts: string[] = [];
  if (toggles['Include intro']) parts.push('[Intro]');
  
  if (structure === 'Standard verse and chorus') {
    parts.push('[Verse 1]');
    if (toggles['Include pre-chorus']) parts.push('[Pre-Chorus]');
    parts.push('[Chorus]');
    parts.push('[Verse 2]');
    if (toggles['Include pre-chorus']) parts.push('[Pre-Chorus]');
    parts.push('[Chorus]');
    if (toggles['Include bridge']) parts.push('[Bridge]');
    if (toggles['Include breakdown']) parts.push('[Breakdown]');
    parts.push('[Chorus]');
  } else if (structure === 'Slow build') {
    parts.push('[Verse 1 (Quiet)]');
    parts.push('[Verse 2 (Building)]');
    if (toggles['Include pre-chorus']) parts.push('[Pre-Chorus]');
    parts.push('[Chorus (Explosive)]');
    if (toggles['Include bridge']) parts.push('[Bridge]');
    if (toggles['Include breakdown']) parts.push('[Breakdown]');
    parts.push('[Chorus]');
  } else if (structure === 'Chorus first') {
    parts.push('[Chorus]');
    parts.push('[Verse 1]');
    if (toggles['Include pre-chorus']) parts.push('[Pre-Chorus]');
    parts.push('[Chorus]');
    parts.push('[Verse 2]');
    if (toggles['Include bridge']) parts.push('[Bridge]');
    if (toggles['Include breakdown']) parts.push('[Breakdown]');
    parts.push('[Chorus]');
  } else if (structure === 'Spoken-word opening') {
    parts.push('[Spoken Intro]');
    parts.push('[Verse 1]');
    parts.push('[Chorus]');
    parts.push('[Verse 2]');
    parts.push('[Chorus]');
    if (toggles['Include bridge']) parts.push('[Bridge]');
    if (toggles['Include breakdown']) parts.push('[Breakdown]');
    parts.push('[Chorus]');
  } else if (structure === 'Breakdown-driven') {
    parts.push('[Verse 1]');
    parts.push('[Chorus]');
    if (toggles['Include breakdown']) parts.push('[Breakdown 1]');
    parts.push('[Verse 2]');
    parts.push('[Chorus]');
    if (toggles['Include breakdown']) parts.push('[Breakdown 2 (Heavier)]');
  } else if (structure === 'No traditional chorus') {
    parts.push('[Verse 1]');
    parts.push('[Refrain]');
    parts.push('[Verse 2]');
    parts.push('[Refrain]');
    if (toggles['Include bridge']) parts.push('[Bridge]');
    if (toggles['Include breakdown']) parts.push('[Breakdown]');
    parts.push('[Verse 3]');
    parts.push('[Refrain]');
  } else if (structure === 'Cinematic narrative') {
    parts.push('[Scene 1]');
    parts.push('[Scene 2]');
    parts.push('[Chorus / Climax]');
    parts.push('[Scene 3]');
    if (toggles['Include breakdown']) parts.push('[Breakdown / Destruction]');
    parts.push('[Chorus / Climax]');
    parts.push('[Resolution]');
  } else {
     parts.push('[Verse 1]');
     parts.push('[Chorus]');
     parts.push('[Verse 2]');
     parts.push('[Chorus]');
     if (toggles['Include bridge']) parts.push('[Bridge]');
     if (toggles['Include breakdown']) parts.push('[Breakdown]');
     parts.push('[Chorus]');
  }
  
  if (toggles['Include outro']) parts.push('[Outro]');
  
  return parts.join(' -> ');
}

export function buildPromptFromParams(params: GenerationParams): string {
  let prompt = '';

  if (params.mode === 'format') {
    prompt += `Task: Format the provided raw lyrics with clear section labels (e.g., [Verse 1], [Chorus], [Bridge], [Breakdown]) based on the natural flow of the text. Do not rewrite the lyrics unless necessary to fix glaring errors. Generate the production metadata based on the provided parameters.\n\n`;
    prompt += `Raw Lyrics to Format:\n"""\n${params.rawLyrics || '[Paste your lyrics here]'}\n"""\n\n`;
  } else {
    prompt += `Task: Generate an original song based on the provided concept and parameters.\n\n`;
    prompt += `Idea/Concept: ${params.idea || 'None provided'}\n\n`;
  }

  prompt += `--- METADATA & PARAMETERS ---\n`;
  prompt += `Emotional Core: ${params.emotionalCore.join(', ') || 'Unspecified'}\n`;
  
  const activeStyles = Object.entries(params.styleBlend).filter(([_, v]) => v > 0).map(([k]) => k);
  prompt += `Style Blend: ${activeStyles.length > 0 ? activeStyles.join(', ') : 'Unspecified'}\n`;
  
  prompt += `Heaviness: ${params.heaviness}/10\n`;
  prompt += `Vocal Delivery: ${params.vocalDelivery.join(', ') || 'Unspecified'}\n`;
  
  if (params.mode === 'generate') {
    prompt += `Song Structure: ${params.structure}\n`;
    prompt += `Suggested Progression: ${getStructureProgression(params.structure, params.toggles)}\n`;
  }
  
  prompt += `Language Intensity: ${params.languageIntensity}\n`;
  
  const activeToggles = Object.entries(params.toggles).filter(([_, v]) => v).map(([k]) => k);
  prompt += `Toggles Enabled: ${activeToggles.length > 0 ? activeToggles.join(', ') : 'None'}`;

  return prompt;
}
