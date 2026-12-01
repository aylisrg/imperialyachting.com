import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { BlogPost } from "@/data/posts";
import { PostArticle } from "../PostArticle";
import { HomeSocial } from "../HomeSocial";
import { HomeStories } from "../HomeStories";
import { ContentBanner } from "../ContentBanner";
import { SAMPLE_BANNER, SAMPLE_SOCIAL, SAMPLE_STORIES } from "@/lib/content-sample";

afterEach(cleanup);

const post: BlogPost = {
  slug: "s", title: "T", description: "d", datePublished: "2026-12-01T00:00:00Z", dateModified: "2026-12-01T00:00:00Z",
  author: "A", category: "Journal", readingMinutes: 1, sections: [{ heading: "", paragraphs: ["Body"] }],
};

describe("article Telegram button", () => {
  it("shows the button with the link when the article has one", () => {
    render(<PostArticle post={{ ...post, telegramUrl: "https://t.me/iy/9" }} />);
    expect(screen.getByRole("link", { name: "Open in Telegram" })).toHaveAttribute("href", "https://t.me/iy/9");
  });
  it("no link, no button", () => {
    render(<PostArticle post={post} />);
    expect(screen.queryByRole("link", { name: "Open in Telegram" })).toBeNull();
  });
  it("a section without a heading renders no empty h2", () => {
    const { container } = render(<PostArticle post={post} />);
    expect(container.querySelector("h2")).toBeNull();
  });
});

describe("home content places", () => {
  it("social: at most 6 tiles, source label on each, Instagram first", () => {
    const { container } = render(<HomeSocial slots={[...SAMPLE_SOCIAL, SAMPLE_SOCIAL[0]]} />);
    expect(container.querySelectorAll(".cs-tile")).toHaveLength(6);
    expect(container.querySelector(".cs-tile b")?.textContent).toBe("Instagram");
  });
  it("social: nothing to show renders nothing", () => {
    const { container } = render(<HomeSocial slots={[]} />);
    expect(container.firstChild).toBeNull();
  });
  it("social: an unsafe link does not become an href", () => {
    const { container } = render(<HomeSocial slots={[{ ...SAMPLE_SOCIAL[0], link_url: "javascript:alert(1)" }]} />);
    expect(container.querySelector("a")).toBeNull();
  });
  it("stories: one circle per story with its caption", () => {
    render(<HomeStories slots={SAMPLE_STORIES} />);
    expect(screen.getByText("At the helm")).toBeInTheDocument();
    expect(document.querySelectorAll(".cs-st")).toHaveLength(6);
  });
  it("stories: empty list renders nothing", () => {
    const { container } = render(<HomeStories slots={[]} />);
    expect(container.firstChild).toBeNull();
  });
  it("banner: desktop and phone files, linked", () => {
    const { container } = render(<ContentBanner slot={SAMPLE_BANNER} />);
    expect(container.querySelector("source")?.getAttribute("srcset")).toContain("banner-desktop");
    expect(container.querySelector("img")?.getAttribute("src")).toContain("banner-phone");
    expect(container.querySelector("a")).toHaveAttribute("href", "https://imperialyachting.com/fleet");
  });
});

describe("story viewer timing", () => {
  const close = vi.fn();
  beforeEach(() => {
    vi.useFakeTimers();
    window.matchMedia = ((q: string) => ({ matches: false, media: q })) as unknown as typeof window.matchMedia;
    HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
    HTMLDialogElement.prototype.close = function () { close(); this.removeAttribute("open"); this.dispatchEvent(new Event("close")); };
    close.mockClear();
  });
  afterEach(() => vi.useRealTimers());

  const caption = () => document.querySelector(".cs-dlg .cs-row .cap")?.textContent;
  const open = (i = 0) => act(() => { fireEvent.click(document.querySelectorAll(".cs-st")[i]); });

  it("moves to the next story after 7 s", () => {
    render(<HomeStories slots={SAMPLE_STORIES} />);
    open();
    expect(caption()).toBe("Charter");
    act(() => { vi.advanceTimersByTime(6900); });
    expect(caption()).toBe("Charter");
    act(() => { vi.advanceTimersByTime(200); });
    expect(caption()).toBe("Brandwave");
  });
  it("holding (after the 250 ms press that counts as viewing) pauses; releasing continues with the time left", () => {
    render(<HomeStories slots={SAMPLE_STORIES} />);
    open();
    act(() => { vi.advanceTimersByTime(3000); });
    const frame = document.querySelector(".cs-frame")!;
    act(() => { fireEvent.pointerDown(frame); vi.advanceTimersByTime(300); });
    act(() => { vi.advanceTimersByTime(20000); });
    expect(caption()).toBe("Charter");
    act(() => { fireEvent.pointerUp(frame); });
    act(() => { vi.advanceTimersByTime(3600); });
    expect(caption()).toBe("Charter");
    act(() => { vi.advanceTimersByTime(200); });
    expect(caption()).toBe("Brandwave");
  });
  it("the tap that ends a hold does not page", () => {
    render(<HomeStories slots={SAMPLE_STORIES} />);
    open();
    const frame = document.querySelector(".cs-frame")!;
    act(() => { fireEvent.pointerDown(frame); vi.advanceTimersByTime(300); fireEvent.pointerUp(frame); });
    act(() => { fireEvent.click(document.querySelector(".cs-tap.r")!); });
    expect(caption()).toBe("Charter");
    act(() => { fireEvent.click(document.querySelector(".cs-tap.r")!); });
    expect(caption()).toBe("Brandwave");
  });
  it("after the last story the viewer closes", () => {
    render(<HomeStories slots={SAMPLE_STORIES} />);
    open(SAMPLE_STORIES.length - 1);
    act(() => { vi.advanceTimersByTime(7100); });
    expect(close).toHaveBeenCalledTimes(1);
  });
  it("shows the sound button only for video stories", () => {
    const slots = [{ ...SAMPLE_STORIES[0], media_type: "video" as const, file_url: "/a.mp4", poster_url: "/p.jpg" }, SAMPLE_STORIES[1]];
    render(<HomeStories slots={slots} />);
    open(0);
    expect(document.querySelector(".cs-snd")).not.toBeNull();
    act(() => { fireEvent.click(document.querySelector(".cs-tap.r")!); });
    expect(document.querySelector(".cs-snd")).toBeNull();
  });
});
