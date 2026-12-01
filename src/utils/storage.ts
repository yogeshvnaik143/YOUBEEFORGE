import { DEFAULT_STUDIO_PROFILE } from '../data/defaults';
import type { ProjectRecord, StudioProfile } from '../types/studio';

const PROFILE_KEY = 'youbeeforge_studio_profile_v1';
const PROJECTS_KEY = 'youbeeforge_projects_v1';

export function loadStudioProfile(): StudioProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_STUDIO_PROFILE;
    const parsed = JSON.parse(raw) as Partial<StudioProfile>;
    return {
      ...DEFAULT_STUDIO_PROFILE,
      ...parsed,
    };
  } catch {
    return DEFAULT_STUDIO_PROFILE;
  }
}

export function saveStudioProfile(profile: StudioProfile): void {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Storage quota exceeded or unavailable; ignore gracefully
  }
}

export function loadProjects(): ProjectRecord[] {
  try {
    const raw = window.localStorage.getItem(PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      sslStatus: 'Active (Auto-SSL / HTTPS)',
      ...item,
    })) as ProjectRecord[];
  } catch {
    return [];
  }
}

export function saveProjects(projects: ProjectRecord[]): void {
  try {
    window.localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  } catch {
    // Storage quota exceeded or unavailable; ignore gracefully
  }
}
