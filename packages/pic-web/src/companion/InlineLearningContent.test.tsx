// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { APPROVED_INLINE_IMAGES, InlineLearningContent } from "./InlineLearningContent";

const approved = [
  ["מרכבה", "merkava.jpg", "המרכבה: הבית האנרגטי של הגוף"],
  ["משולש", "fp_triangle.png", "משולש אמא, אבא, ילד"],
  ["מראה", "fp_mirror.jpg", "ג' וז': הגבר כמראה שמשקפת תמונה מנוגדת"],
  ["מפגש", "fp_meeting.jpg", "ג' וז' נפגשים מתוך הבנה, והחיצים מראים את התנועה"],
  ["זוג-תפוח", "fp_union.jpg", "בני הזוג יוצרים יחד צורה אחת של תפוח"],
  ["תפוח", "fp_apple.jpg", "התפוח: סמל של זרימה, הבנה, שגשוג והרמוניה"],
  ["חץ", "fp_arrow.png", "קו המחשבה: מנקודה ג' אל המטרה A"],
  ["צעדים", "fp_steps.png", "התקדמות בצעדים של 1 ו-0 בדרך אל המטרה A"],
  ["טורוס", "fp_torus.jpg", "זרימת האנרגיה של התפוח"],
  ["ילד", "fp_child.jpg", "קו המחשבה של הילד אל המטרה שלו"],
  ["מנעד-רגשות", "emotions_range.png", "מנעד הרגשות, על פי מפת התודעה של דייוויד ר. הוקינס"],
] as const;

describe("approved inline learning images", () => {
  afterEach(cleanup);
  it("renders all eleven exact approved tokens with their accessible alt text", () => {
    expect(Object.keys(APPROVED_INLINE_IMAGES).sort()).toEqual(approved.map(([name]) => name).sort());
    for (const [name, filename, alt] of approved) {
      const { container, unmount } = render(<p><InlineLearningContent text={`לפני [[תמונה:${name}]] אחרי`} /></p>);
      const image = screen.getByRole("img", { name: alt });
      const source = image.getAttribute("src") ?? "";
      expect(source).toContain(filename);
      expect(source).toMatch(/^\/(?!\/)/);
      expect(container.textContent).toContain("לפני ");
      expect(container.textContent).toContain(" אחרי");
      unmount();
    }
  });

  it("preserves text and the order of several approved image tokens", () => {
    const { container } = render(<p><InlineLearningContent text="א [[תמונה:מרכבה]] ב [[תמונה:מנעד-רגשות]] ג" /></p>);
    expect(Array.from(container.querySelectorAll("img")).map((image) => image.getAttribute("alt")))
      .toEqual([approved[0][2], approved[10][2]]);
    expect(container.textContent).toBe("א  ב  ג");
  });

  it.each([
    "[[תמונה:לא-מאושר]]",
    "[[תמונה:../knowledge.json]]",
    "[[תמונה:https://attacker.example/pixel.png]]",
    "[[תמונה:/companion-images/merkava.jpg]]",
    "[[תמונה:constructor]]",
    "[[תמונה:toString]]",
    "[[תמונה:__proto__]]",
    "[[תמונה:מרכבה",
  ])("keeps an unknown or malformed token inert as text: %s", (token) => {
    const { container } = render(<p><InlineLearningContent text={token} /></p>);
    expect(container.textContent).toBe(token);
    expect(container.querySelector("img")).toBeNull();
  });

  it("renders markup-like provider text as text, never as HTML", () => {
    const { container } = render(<p><InlineLearningContent text={'<img src=x onerror="alert(1)">'} /></p>);
    expect(container.textContent).toBe('<img src=x onerror="alert(1)">');
    expect(container.querySelector("img")).toBeNull();
  });

  it("replaces a missing static image with alt text instead of a broken image", () => {
    const alt = approved[0][2];
    render(<InlineLearningContent text="[[תמונה:מרכבה]]" />);
    fireEvent.error(screen.getByRole("img", { name: alt }));
    expect(screen.getByText(alt)).toBeTruthy();
    expect(screen.queryByRole("img")).toBeNull();
  });
});
