import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { TileImage } from "../TileImage";

afterEach(cleanup);

describe("TileImage (IY-2586: запасная обложка)", () => {
  it("на ошибке загрузки берёт запасную", () => {
    const { container } = render(<TileImage src="https://i.ytimg.com/vi/x/maxresdefault.jpg" fallback="https://i.ytimg.com/vi/x/hqdefault.jpg" />);
    const img = container.querySelector("img")!;
    fireEvent.error(img);
    expect(img.getAttribute("src")).toBe("https://i.ytimg.com/vi/x/hqdefault.jpg");
  });
  it("на заглушке YouTube 120 px берёт запасную, на нормальной картинке — нет", () => {
    const { container } = render(<TileImage src="max.jpg" fallback="hq.jpg" />);
    const img = container.querySelector("img")!;
    Object.defineProperty(img, "naturalWidth", { value: 1280, configurable: true });
    fireEvent.load(img);
    expect(img.getAttribute("src")).toBe("max.jpg");
    Object.defineProperty(img, "naturalWidth", { value: 120, configurable: true });
    fireEvent.load(img);
    expect(img.getAttribute("src")).toBe("hq.jpg");
  });
  it("без запасной остаётся на своей", () => {
    const { container } = render(<TileImage src="a.jpg" />);
    const img = container.querySelector("img")!;
    fireEvent.error(img);
    expect(img.getAttribute("src")).toBe("a.jpg");
  });
});
