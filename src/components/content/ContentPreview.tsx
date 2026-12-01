import Link from "next/link";
import { HomeStories } from "@/components/content/HomeStories";
import { ContentBanner } from "@/components/content/ContentBanner";
import { HomeSocial } from "@/components/content/HomeSocial";
import { PostArticle } from "@/components/content/PostArticle";
import { WakeSection } from "@/components/wake/blocks";
import { cormorant } from "@/components/wake/font";
import { SITE_CONFIG } from "@/lib/constants";
import { HOME_HERO_CLIP, HOME_POSTER_BASE } from "@/data/home";
import { SAMPLE_BANNER, SAMPLE_POST, SAMPLE_SOCIAL, SAMPLE_STORIES } from "@/lib/content-sample";
import "@/components/home/tokens.css";
import "@/components/home/home.css";
import "@/components/wake/wake.css";
import "./content.css";

const label: React.CSSProperties = { background: "#fff", color: "#111", padding: "8px 20px", fontSize: 13, borderTop: "3px solid #c0392b" };

/** The five content places with sample data (the designer's mockup): for screenshots and review, no database rows needed. */
export function ContentPreview() {
  return (
    <div className={`iyh iyp ${cormorant.variable}`}>
      <div style={label}><b>1. Первый экран</b> — рамка с заставкой; в живом виде поверх идёт ролик 16:9 или 9:16.</div>
      <section className="hero">
        <div className="v">
          <div className="media cs-hero">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${HOME_POSTER_BASE}/${HOME_HERO_CLIP}.jpg`} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
          </div>
        </div>
        <div className="shade" />
        <div className="tag">A Dubai Harbour yacht house. We own and run every vessel we put to sea.</div>
        <h1 className="serif"><span>Imperial</span></h1>
        <div className="cta">
          <Link className="btn" href="/fleet">Book a charter</Link>
          <a className="btn ghost" href={SITE_CONFIG.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </div>
      </section>

      <div style={label}><b>3. Сторис</b> — нажмите кружок.</div>
      <HomeStories slots={SAMPLE_STORIES} />

      <div style={label}><b>2. Баннерная полоса</b></div>
      {/* the text sits in the marketer's file; here it is laid over the sample picture, as in the mockup */}
      <div className="cs-sample-box">
        <ContentBanner slot={SAMPLE_BANNER} />
        <div className="cs-sample" aria-hidden="true"><h3 className="serif">Sunset charters</h3><p>From Dubai Harbour</p></div>
      </div>

      <div style={label}><b>5. Из соцсетей</b></div>
      <HomeSocial slots={SAMPLE_SOCIAL} />

      <div style={label}><b>4. Блог</b> — низ статьи: обложка и кнопка Telegram.</div>
      <WakeSection>
        <PostArticle post={SAMPLE_POST} />
      </WakeSection>
    </div>
  );
}
