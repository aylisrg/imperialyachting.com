import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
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
