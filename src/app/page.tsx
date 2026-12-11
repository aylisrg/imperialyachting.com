import { Cormorant_Garamond } from "next/font/google";
import { JsonLd } from "@/components/seo/JsonLd";
import Link from "next/link";
import { organizationSchema, localBusinessSchema, websiteSchema } from "@/components/seo/schemas";
import { SITE_CONFIG, SPEEDBOAT_TRANSFER } from "@/lib/constants";
import { FAQSection } from "@/components/sections/FAQSection";
import { HOME_FLEET, HOME_HERO_CLIP, HOME_POSTER_BASE, builtRefit } from "@/data/home";
import { HomeVideo } from "@/components/home/HomeVideo";
import { HeroSlotMedia } from "@/components/content/HeroSlotMedia";
import { HomeStories } from "@/components/content/HomeStories";
import { ContentBanner } from "@/components/content/ContentBanner";
import { HomeSocial } from "@/components/content/HomeSocial";
import { fetchSlots } from "@/lib/content-db";
import { fetchYouTubeVideos } from "@/lib/youtube";
import { SOCIAL_TILES_MAX, mergeSocialTiles } from "@/lib/content-slots";
import { HomeChrome } from "@/components/home/HomeChrome";
import { CharterSearchLinks } from "@/components/wake/CharterSearchLinks";
import { HomeMotion } from "@/components/home/HomeMotion";
import "@/components/home/tokens.css";
import "@/components/home/home.css";
import "@/components/content/content.css";

// IY-2586: hero, stories, banner and "from social" come from /admin/content; a minute is the longest a new file waits.
export const revalidate = 60;

// Display serif for the home redesign (issue #46). Self-hosted by next/font, scoped to this route.
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
  display: "swap",
});

function Spec({ k, v }: { k: string; v: string | number | null }) {
  if (v == null) return null;
  return (
    <div>
      <div className="k cap">{k}</div>
      <div className="val">{v}</div>
    </div>
  );
}

/** IY-2988: услуги главной; каждый пункт — ссылка на свою страницу. Цена Speedboat — из SPEEDBOAT_TRANSFER. */
const SVC_LIST: { ix: string; title: string; href: string; text: string }[] = [
  { ix: "i", title: "Charter", href: "/services/charter", text: "Day, weekly and monthly charters with crew, from Dubai Harbour." },
  { ix: "ii", title: "Yacht management", href: "/services/yacht-management", text: "Crew, maintenance, charter revenue and accounting for owners." },
  { ix: "iii", title: "Cinematography", href: "/services/cinematography", text: "Yacht-based film, drone and content production." },
  { ix: "iv", title: "Brandwave", href: "/services/brandwave", text: "Identity, yacht wrapping and campaigns for marine brands." },
  {
    ix: "v",
    title: "Speedboat transfer",
    href: SPEEDBOAT_TRANSFER.path,
    text: `A Van Dutch to your yacht, island or pier. ${SPEEDBOAT_TRANSFER.pricePerHourAed.toLocaleString("en-US")} AED per hour, VAT included.`,
  },
];

/** IY-1596: кадры услуг по порядку списка (Charter, Yacht management, Cinematography, Brandwave, Speedboat transfer). */
const SVC_KADRY: [string, string][] = [
  ["charter", "Guests on the bow of Moneta"],
  ["management", "Helm station of Moneta"],
  ["cinematography", "Photo session on board"],
  ["brandwave", "Brand shoot on deck"],
  ["speedboat", "Van Dutch 40 against the Dubai skyline"],
];

export default async function HomePage() {
  const [heroSlots, storySlots, bannerSlots, socialManual, youtube] = await Promise.all([
    fetchSlots("hero", 1),
    fetchSlots("story"),
    fetchSlots("banner", 1),
    fetchSlots("social", SOCIAL_TILES_MAX),
    fetchYouTubeVideos(12),
  ]);
  // manual tiles first, then the latest Imperial Wave videos (same feed and cache as the blog)
  const socialSlots = mergeSocialTiles(socialManual, youtube);
  const hero = heroSlots[0];
  const banner = bannerSlots[0];
  // the note names what is in the clip: the built-in one has its own, an uploaded one only its caption
  const heroNote = hero ? hero.caption?.trim() : "Van Dutch 40 \u00a0/\u00a0 at speed";
  return (
    <div className={`iyh ${cormorant.variable}`}>
      <JsonLd data={organizationSchema()} />
      <JsonLd data={localBusinessSchema()} />
      <JsonLd data={websiteSchema()} />

      <HomeChrome />
      <main>

      <section className="hero">
        <div className="v">
          {hero ? (
            <HeroSlotMedia
              desktop={hero.file_url}
              mobile={hero.file_mobile_url}
              posterDesktop={hero.poster_url}
              posterMobile={hero.poster_mobile_url}
              alt={hero.caption || "Imperial Yachting"}
              fallbackPoster={`${HOME_POSTER_BASE}/${HOME_HERO_CLIP}.jpg`}
            />
          ) : (
            <HomeVideo clip={HOME_HERO_CLIP} hero alt="Van Dutch 40 at speed off Dubai Harbour" />
          )}
        </div>
        <div className="shade" />
        <div className="tag">A Dubai Harbour yacht house. We own and run every vessel we put to sea.</div>
        <h1 className="serif"><span>Imperial</span></h1>
        <div className="cta">
          <Link className="btn" href="/fleet">Book a charter</Link>
          <a className="btn ghost" href={SITE_CONFIG.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </div>
        <div className="meta cap">
          {/* stays even when empty: the other two are placed by their order */}
          <span>{heroNote}</span>
          <span>Dubai Harbour</span>
          <span>Scroll</span>
        </div>
      </section>

      <HomeStories slots={storySlots} />
      {banner ? <ContentBanner slot={banner} /> : null}

      <section className="man">
        <div className="frame"><HomeVideo clip="vd40-aerial" alt="Van Dutch 40 from above" /></div>
        <div className="l serif">Owned.</div>
        <div className="l r serif"><i>Operated.</i></div>
        <div className="sub">Charter, management, film and brand work, run from one berth by the people who own the boats.</div>
      </section>

      <section className="crew">
        <div className="t">
          <h2 className="serif">On board.<br /><i>Every time.</i></h2>
          <p>The people who own the boats are on them. From the berth at Dubai Harbour.</p>
        </div>
        <div>
          <div className="a"><HomeVideo clip="ilia-harbour" alt="Ilia at Dubai Harbour" sizes="(max-width:768px) 100vw, 56vw" /></div>
          <div className="cap s">Ilia &nbsp;/&nbsp; Dubai Harbour</div>
        </div>
        <div>
          <div className="b"><HomeVideo clip="ilia-onboard" alt="Aboard the Evo 43" sizes="(max-width:768px) 100vw, 42vw" /></div>
          <div className="cap s">Aboard the Evo 43</div>
        </div>
        <div>
          <div className="c"><HomeVideo clip="misha-onboard" aspect={1920 / 2398} alt="Misha at Dubai Harbour" sizes="(max-width:768px) 100vw, 26vw" /></div>
          <div className="cap s">Misha &nbsp;/&nbsp; Dubai Harbour</div>
        </div>
      </section>

      <section className="svc">
        <div className="bg">
          <div className="b0"><HomeVideo clip="evo43-run" alt="Evo 43 under way" /></div>
          <div className="b1"><HomeVideo clip="moneta-golden" alt="Moneta at golden hour" /></div>
          {/* IY-1596: своя картинка у каждой услуги — кадры из наших видео, проявляются вместе с услугой */}
          {SVC_KADRY.map(([k, alt], i) => (
            <div key={k} className={`k k${i + 1}`}><img src={`/media/home/services/${k}.jpg`} alt={alt} loading="lazy" decoding="async" /></div>
          ))}
        </div>
        <div className="shade" />
        <div className="head cap"><span className="ix">02</span>&nbsp;&nbsp; Services</div>
        <div className="list">
          {SVC_LIST.map((v) => (
            <Link key={v.href} className="it" href={v.href}>
              <span className="ix">{v.ix}</span>
              <h3 className="serif">{v.title}<span className="go" aria-hidden="true">&nbsp;&rarr;</span></h3>
              <p>{v.text}</p>
            </Link>
          ))}
          {/* IY-2988: статическая страница из public/SPIS — обычная ссылка, не next/link */}
          {/* IY-2798: ссылки с поисковыми якорями стоят под списком: пункт услуги сам ссылка, ссылку в ссылку не вложить */}
          <div className="spis">
            <a className="cap" href="/SPIS">Powered by SPIS technology</a>
            <CharterSearchLinks />
          </div>
        </div>
      </section>

      <section className="fleet">
        <div className="track">
          <div className="intro">
            <div className="cap"><span className="ix">03</span>&nbsp;&nbsp; The fleet</div>
            <h2 className="serif">Three<br />hulls.<br /><i>One crew.</i></h2>
            <div className="cap" style={{ color: "var(--earth)" }}>Scroll</div>
          </div>
          {HOME_FLEET.map((y) => (
            <div className="panel" key={y.slug} data-slug={y.slug}>
              <div className="v"><HomeVideo clip={y.clip} alt={y.name} sizes="(max-width:768px) 100vw, 78vw" /></div>
              <span className="no cap">Hull {y.hull}</span>
              <div className="info">
                <h3 className="serif">{y.name}</h3>
                {y.model && <div className="cap mdl">{y.model}</div>}
                <Spec k="LOA" v={y.loa} />
                <Spec k="Guests" v={y.guests} />
                <Spec k="Built / Refit" v={builtRefit(y)} />
                {y.modelYear && <Spec k="Model year" v={y.modelYear} />}
                <Spec k="Berth" v={y.berth} />
                <Link className="book cap" href={y.href}>Book {y.name}</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="par" id="partners">
        <div className="v">
          <HomeVideo clip="harbour-sunset" alt="Dubai Harbour at sunset" />
          <div className="shade" />
        </div>
        <div className="c">
          <div className="cap" style={{ color: "var(--mute)" }}><span className="ix">04</span>&nbsp;&nbsp; For agents and service providers</div>
          <h2 className="serif">Work with<br /><i>the operator.</i></h2>
          <p>Direct access to an owned fleet and in-house crew. Terms for agencies, concierges and service providers on request.</p>
          <a className="btn" href={SITE_CONFIG.whatsapp} target="_blank" rel="noopener noreferrer">Request terms</a>
        </div>
      </section>

      <div className="iyh-legacy"><FAQSection /></div>
      <HomeSocial slots={socialSlots} />
      </main>
      <footer className="facts">
        <div className="g">
          <div><span className="cap">Legal entity</span><p>Imperial Charter Yachting Services L.L.C</p></div>
          <div><span className="cap">Trade licence</span><p>No. 960574 &nbsp;/&nbsp; <Link href="/documents">Docs</Link> &nbsp;/&nbsp; <Link href="/careers">Careers</Link></p></div>
          <div><span className="cap">Berth</span><p>Dubai Harbour Yacht Club</p></div>
          <div><span className="cap">Desk</span><p><a href={`tel:${SITE_CONFIG.phone}`}>+971 52 835 5939</a> &nbsp;/&nbsp; <a href={`mailto:${SITE_CONFIG.email}`}>{SITE_CONFIG.email}</a></p></div>
        </div>
        <p className="cap" style={{ marginTop: 32 }}><Link href="/yachts-for-sale">Yacht Sales</Link></p>
        <div className="big serif" aria-hidden="true">IMPERIAL</div>
      </footer>

      <HomeMotion />
    </div>
  );
}
