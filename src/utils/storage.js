const STORAGE_KEY = 'huefill_saved_drawings_v1';

export function loadSavedDrawings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveDrawingState(drawingId, data) {
  const current = loadSavedDrawings();
  const next = {
    ...current,
    [drawingId]: {
      fills: data.fills || {},
      strokes: data.strokes || [],
      updatedAt: Date.now(),
    },
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function clearDrawingState(drawingId) {
  const current = loadSavedDrawings();
  delete current[drawingId];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  return current;
}