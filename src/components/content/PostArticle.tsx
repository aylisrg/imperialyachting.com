import type { BlogPost } from "@/data/posts";
import "./content.css";

/** Article body: optional 16:9 cover, sections, and at the bottom the Telegram button (no link, no button). */
export function PostArticle({ post }: { post: BlogPost }) {
  return (
    <article className="w-post">
      {post.coverImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="cs-cover" src={post.coverImage} alt={post.title} decoding="async" />
      ) : null}
      {post.sections.map((s, si) => (
        <section key={s.heading || si}>
          {s.heading ? <h2 className="serif">{s.heading}</h2> : null}
          {s.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          {s.bullets?.length ? <ul>{s.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul> : null}
        </section>
      ))}
      {post.telegramUrl ? (
        <p className="cs-tg">
          <a className="btn o" href={post.telegramUrl} target="_blank" rel="noopener noreferrer">Open in Telegram</a>
        </p>
      ) : null}
    </article>
  );
}
