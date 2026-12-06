import { describe, expect, it } from "vitest";
import {
  addLabel,
  bindChrome,
  bindSetWall,
  bindSizeSheet,
  bindTouchMark,
  confirmLabel,
  hintText,
  hintVisible,
  originalLabel,
  readFailureText,
  readingText,
  setWallLabel,
  smallLabel,
  standardLabel,
  wallSetText,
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

describe("setWallLabel", () => {
  it("labels the control Set wall", () => {
    expect(setWallLabel).toBe("Set wall");
  });
});

describe("wallSetText", () => {
  it("confirms with the sentence Wall set.", () => {
    expect(wallSetText).toBe("Wall set.");
  });
});

describe("bindSetWall", () => {
  it("hides the control until the camera is granted and then shows the confirmation", () => {
    const button = { type: "", textContent: "", hidden: false };
    const status = { textContent: "old", hidden: false };
    const controls = bindSetWall(
      button as HTMLButtonElement,
      status as HTMLElement,
    );

    expect(button.type).toBe("button");
    expect(button.textContent).toBe("Set wall");
    expect(button.hidden).toBe(true);
    expect(status.hidden).toBe(true);
    expect(status.textContent).toBe("");

    controls.setVisible(true);
    controls.showConfirmed();

    expect(button.hidden).toBe(false);
    expect(status.hidden).toBe(false);
    expect(status.textContent).toBe("Wall set.");
  });
});

describe("bindTouchMark", () => {
  it("places a mark at the finger and hides it when the touch ends", () => {
    const mark = { hidden: false, style: { left: "", top: "" } };
    const touch = bindTouchMark(mark as HTMLElement);

    touch.show(12, 34);
    expect(mark.hidden).toBe(false);
    expect(mark.style.left).toBe("12px");
    expect(mark.style.top).toBe("34px");

    touch.hide();
    expect(mark.hidden).toBe(true);
  });
});

