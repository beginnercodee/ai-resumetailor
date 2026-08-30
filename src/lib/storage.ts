/**
 * Safe client-side storage utility for large resume and job text.
 * Prevents URL parameter truncation and HTTP 414 URI Too Long errors.
 */

const RESUME_KEY = 'ai_resume_tailor_resume';
const JOB_KEY = 'ai_resume_tailor_job';

export function saveResumeToStorage(resumeText: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    sessionStorage.setItem(RESUME_KEY, resumeText.trim());
    return true;
  } catch (err) {
    console.error('Failed to save resume to sessionStorage:', err);
    return false;
  }
}

export function getResumeFromStorage(): string {
  if (typeof window === 'undefined') return '';
  try {
    return sessionStorage.getItem(RESUME_KEY) || '';
  } catch (err) {
    console.error('Failed to get resume from sessionStorage:', err);
    return '';
  }
}

export function saveJobToStorage(jobDesc: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    sessionStorage.setItem(JOB_KEY, jobDesc.trim());
    return true;
  } catch (err) {
    console.error('Failed to save job to sessionStorage:', err);
    return false;
  }
}

export function getJobFromStorage(): string {
  if (typeof window === 'undefined') return '';
  try {
    return sessionStorage.getItem(JOB_KEY) || '';
  } catch (err) {
    console.error('Failed to get job from sessionStorage:', err);
    return '';
  }
}

export function clearSessionData(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(RESUME_KEY);
    sessionStorage.removeItem(JOB_KEY);
  } catch (err) {
    console.warn('Failed to clear sessionStorage data:', err);
  }
}
