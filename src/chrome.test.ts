import { describe, expect, it } from "vitest";
import {
  addLabel,
  bindChrome,
  bindSizeSheet,
  confirmLabel,
  hintText,
  hintVisible,
  originalLabel,
  readFailureText,
  readingText,
  smallLabel,
  standardLabel,
} from "./chrome";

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

  it("hides the hint while Add stays visible", () => {
    const addButton = { type: "", textContent: "", hidden: true };
    const hint = { textContent: "", hidden: true };
    const setVisible = bindChrome(
      addButton as HTMLButtonElement,
      hint as HTMLElement,
    );

    setVisible(true);
    setVisible.setHintVisible(false);

    expect(addButton.hidden).toBe(false);
    expect(hint.hidden).toBe(true);
  });

  it("hides Add while the hint stays visible", () => {
    const addButton = { type: "", textContent: "", hidden: true };
    const hint = { textContent: "", hidden: true };
    const setVisible = bindChrome(
      addButton as HTMLButtonElement,
      hint as HTMLElement,
    );

    setVisible(true);
    setVisible.setAddVisible(false);

    expect(addButton.hidden).toBe(true);
    expect(hint.hidden).toBe(false);
  });
});

describe("hintVisible", () => {
  it("is true when the photo count is 0", () => {
    expect(hintVisible(0)).toBe(true);
  });

  it("is false when the photo count is 1", () => {
    expect(hintVisible(1)).toBe(false);
  });

  it("is false when the photo count is above 1", () => {
    expect(hintVisible(2)).toBe(false);
  });
});

describe("size sheet labels", () => {
  it("labels the small size Small", () => {
    expect(smallLabel).toBe("Small");
  });

  it("labels the standard size Standard", () => {
    expect(standardLabel).toBe("Standard");
  });

  it("labels the original size Original", () => {
    expect(originalLabel).toBe("Original");
  });

  it("labels confirm as Add this photo", () => {
    expect(confirmLabel).toBe("Add this photo");
  });
});

describe("bindSizeSheet", () => {
  it("writes Small, Standard, Original, and the confirm label", () => {
    const small = { textContent: "" };
    const standard = { textContent: "" };
    const original = { textContent: "" };
    const confirm = { type: "", textContent: "" };

    bindSizeSheet(
      {
        small: small as HTMLElement,
        standard: standard as HTMLElement,
        original: original as HTMLElement,
      },
      confirm as HTMLButtonElement,
    );

    expect(small.textContent).toBe("Small");
    expect(standard.textContent).toBe("Standard");
    expect(original.textContent).toBe("Original");
    expect(confirm.type).toBe("button");
    expect(confirm.textContent).toBe("Add this photo");
  });
});

describe("readingText", () => {
  it("says the photo is being read", () => {
    expect(readingText).toBe("Reading that photo.");
  });
});

describe("readFailureText", () => {
  it("says the photo could not be read", () => {
    expect(readFailureText).toBe("That photo could not be read.");
  });
});
