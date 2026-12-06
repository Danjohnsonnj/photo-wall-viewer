export const hintText = "add a photo, then hold it to move.";
export const addLabel = "Add";
export const smallLabel = "Small";
export const standardLabel = "Standard";
export const originalLabel = "Original";
export const confirmLabel = "Add this photo";
export const readingText = "Reading that photo.";
export const readFailureText = "That photo could not be read.";
export const setWallLabel = "Set wall";
export const wallSetText = "Wall set.";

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

export interface SetWallControls {
  setVisible(visible: boolean): void;
  showConfirmed(): void;
}

export function bindSetWall(
  button: HTMLButtonElement,
  status: HTMLElement,
): SetWallControls {
  button.type = "button";
  button.textContent = setWallLabel;
  status.textContent = "";
  status.hidden = true;
  const setVisible = (visible: boolean): void => {
    button.hidden = !visible;
  };
  setVisible(false);
  return {
    setVisible,
    showConfirmed(): void {
      status.hidden = false;
      status.textContent = wallSetText;
    },
  };
}

export interface TouchMark {
  show(clientX: number, clientY: number): void;
  hide(): void;
}

export function bindTouchMark(mark: HTMLElement): TouchMark {
  mark.hidden = true;
  return {
    show(clientX, clientY): void {
      mark.hidden = false;
      mark.style.left = `${clientX}px`;
      mark.style.top = `${clientY}px`;
    },
    hide(): void {
      mark.hidden = true;
    },
  };
}
