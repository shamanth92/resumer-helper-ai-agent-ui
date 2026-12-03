// Keeps what the user typed so "Try again" after a failed run does not mean pasting the resume
// again. It lives in sessionStorage (this tab only, gone when the tab closes) and is cleared as
// soon as a run completes. Note that it holds the resume text while a run is in progress.
const KEY = "resume-helper:form-draft";

export interface FormDraft {
  resume: string;
  jobTitle: string;
  location: string;
  jobType: string;
}

export function saveDraft(draft: FormDraft) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // Storage can be unavailable or full: the form just starts empty next time
  }
}

export function loadDraft(): FormDraft | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as FormDraft) : null;
  } catch {
    return null;
  }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing to clear
  }
}
