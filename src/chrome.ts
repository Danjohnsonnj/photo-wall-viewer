export const hintText = "add a photo, then hold it to move.";
export const addLabel = "Add";
export const smallLabel = "Small";
export const standardLabel = "Standard";
export const originalLabel = "Original";
export const confirmLabel = "Add this photo";
export const readingText = "Reading that photo.";
export const readFailureText = "That photo could not be read.";

export function hintVisible(photoCount: number): boolean {
  return photoCount < 1;
}

export interface ChromeControls {
  (visible: boolean): void;
  setAddVisible(visible: boolean): void;
  setHintVisible(visible: boolean): void;
}

export function bindChrome(
  addButton: HTMLButtonElement,
  hint: HTMLElement,
): ChromeControls {
  addButton.type = "button";
  addButton.textContent = addLabel;
  hint.textContent = hintText;

  const setAddVisible = (visible: boolean): void => {
    addButton.hidden = !visible;
  };
  const setHintVisible = (visible: boolean): void => {
    hint.hidden = !visible;
  };
  const setVisible = ((visible: boolean): void => {
    setAddVisible(visible);
    setHintVisible(visible);
  }) as ChromeControls;
  setVisible.setAddVisible = setAddVisible;
  setVisible.setHintVisible = setHintVisible;
  setVisible(false);
  return setVisible;
}

export function bindSizeSheet(
  labels: {
    small: HTMLElement;
    standard: HTMLElement;
    original: HTMLElement;
  },
  confirmButton: HTMLButtonElement,
): void {
  labels.small.textContent = smallLabel;
  labels.standard.textContent = standardLabel;
  labels.original.textContent = originalLabel;
  confirmButton.type = "button";
  confirmButton.textContent = confirmLabel;
}
