export const hintText = "add a photo, then hold it to move.";
export const addLabel = "Add";

export function bindChrome(
  addButton: HTMLButtonElement,
  hint: HTMLElement,
): (visible: boolean) => void {
  addButton.type = "button";
  addButton.textContent = addLabel;
  hint.textContent = hintText;

  const setVisible = (visible: boolean): void => {
    addButton.hidden = !visible;
    hint.hidden = !visible;
  };
  setVisible(false);
  return setVisible;
}
