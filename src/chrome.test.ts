import { describe, expect, it } from "vitest";
import { addLabel, bindChrome, hintText } from "./chrome";

describe("hintText", () => {
  it("tells the person to add a photo and then hold it", () => {
    expect(hintText).toBe("add a photo, then hold it to move.");
  });
});

describe("addLabel", () => {
  it("labels the button Add", () => {
    expect(addLabel).toBe("Add");
  });
});

describe("bindChrome", () => {
  it("hides Add and the hint until they are shown", () => {
    const addButton = { type: "", textContent: "", hidden: false };
    const hint = { textContent: "", hidden: false };

    bindChrome(addButton as HTMLButtonElement, hint as HTMLElement);

    expect(addButton.type).toBe("button");
    expect(addButton.textContent).toBe("Add");
    expect(hint.textContent).toBe("add a photo, then hold it to move.");
    expect(addButton.hidden).toBe(true);
    expect(hint.hidden).toBe(true);
  });

  it("shows Add and the hint and leaves them visible", () => {
    const addButton = { type: "", textContent: "", hidden: true };
    const hint = { textContent: "", hidden: true };
    const setVisible = bindChrome(
      addButton as HTMLButtonElement,
      hint as HTMLElement,
    );

    setVisible(true);
    setVisible(true);

    expect(addButton.hidden).toBe(false);
    expect(hint.hidden).toBe(false);
  });
});
