/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Member {
  name: string;
  role: string;
  description: string;
}

export interface VibeData {
  vibe_score: number;
  vibe_label: 'Toxic' | 'Overthinking' | 'Supportive' | 'Chaotic' | 'Dead' | 'Wholesome' | string;
  vibe_summary: string;
  members: Member[];
  tension_level: number;
  tension_topics: string[];
  recipes: string[];
  // Optional client-side values for session history
  id?: string;
  group_name?: string;
  timestamp?: string;
}

export interface HistoryItem {
  id: string;
  group_name: string;
  vibe_label: string;
  vibe_score: number;
  tension_level: number;
  vibe_summary: string;
  timestamp: string;
  members: Member[];
  tension_topics: string[];
  recipes: string[];
}

export interface AdvisorSuggestion {
  id: string;
  query: string;
  advice: string;
  timestamp: string;
}
