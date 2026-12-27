import { Fragment } from "react";
import { LinkIcon, MapIllustration } from "@/components/LinkIcon";
import { LiveBackground } from "@/components/LiveBackground";
import { ReferrerTracker } from "@/components/ReferrerTracker";
import { Bi, T } from "@/components/T";
import type { LinkItem } from "@/data/fallback-links";
import { getPublicLinks } from "@/lib/data";
import { englishContent } from "@/lib/i18n";

export const revalidate = 60;

function groupLinks(links: LinkItem[]) {
  const groups = new Map<string, LinkItem[]>();
  for (const link of links) {
    const group = groups.get(link.group_name);
    if (group) group.push(link);
    else groups.set(link.group_name, [link]);
  }
  return [...groups.entries()];
}

function GroupTitle({ group, items }: { group: string; items: LinkItem[] }) {
  const custom = items.find((item) => item.group_name_en?.trim())?.group_name_en;
  return (
    <h2>
      <span className="home-group-label">
        <Bi id={group} en={englishContent(group, custom)} />
      </span>
    </h2>
  );
}

function LinkText({ link, short = false }: { link: LinkItem; short?: boolean }) {
  const shorten = short && link.label === "Google Maps & ulasan";
  const label = shorten ? "Google Maps" : link.label;
  const englishLabel = shorten && !link.label_en?.trim()
    ? "Google Maps"
    : englishContent(link.label, link.label_en);

  return (
    <>
      <b><Bi id={label} en={englishLabel} /></b>
      {(link.description || link.description_en) && (
        <small>
          <Bi
            id={link.description ?? ""}
            en={englishContent(link.description ?? "", link.description_en)}
          />
        </small>
      )}
    </>
  );
}

export default async function Home() {
  const links = await getPublicLinks();
  const featured = groupLinks(links.filter((link) => link.is_featured));
  const groups = groupLinks(links.filter((link) => !link.is_featured));
  groups.sort(([a], [b]) => Number(a === "Temui saya") - Number(b === "Temui saya"));

  return (
    <>
      <LiveBackground />
      <main className="home">
        <header className="hero">
          <div className="top">
            <span className="mono">DR</span>
            <span className="live">
              <i></i>Jogja, ID
            </span>
          </div>
          <button type="button" className="stage" id="hero3d" suppressHydrationWarning>
            <span className="sr-only">
              <T>Luncurkan roket</T>
            </span>
            <svg className="stage-fallback" viewBox="0 0 200 100" aria-hidden="true">
              <path d="M20 60C50 0 90 100 100 45S150 10 130 55 60 70 80 30s90-5 100 30" />
            </svg>
            <span className="stage-hint" aria-hidden="true">
              <T>ketuk untuk ship</T>
            </span>
          </button>
          <script type="module" async src="/hero3d-loader.js" />
          <h1 lang="en">
            Untangle it.
            <br />
            <em>Then ship it.</em>
          </h1>
          <p>
            <b>Daffa Raihan</b>, full-stack developer.{" "}
            <T>Web, backend, dan produk yang dipakai orang.</T>
          </p>
          <div className="tape" aria-hidden="true">
            <div>
              Web app<b>✳</b>Backend<b>✳</b>CI/CD<b>✳</b>AI agent<b>✳</b>Web app<b>✳</b>Backend<b>✳</b>CI/CD
              <b>✳</b>AI agent<b>✳</b>
            </div>
          </div>
        </header>

        {featured.map(([group, items]) => (
          <Fragment key={`featured-${group}`}>
            <GroupTitle group={group} items={items} />
            {items.map((link, index) => (
              <a
                key={link.id}
                className={`press feature${index > 0 ? " feature-next" : ""}`}
                href={`/go/${link.id}`}
              >
                <MapIllustration />
                <span className="body">
                  <span><LinkText link={link} /></span>
                  <span className="go" aria-hidden="true">→</span>
                </span>
              </a>
            ))}
          </Fragment>
        ))}

        {groups.map(([group, items]) => (
          <Fragment key={`group-${group}`}>
            <GroupTitle group={group} items={items} />
            {group === "Temui saya" ? (
              <div className="grid">
                {items.map((link, index) => {
                  const wide = items.length % 2 === 1 && index === items.length - 1;
                  return (
                    <a
                      key={link.id}
                      className={`press tile${wide ? " wide" : ""}`}
                      href={`/go/${link.id}`}
                    >
                      <LinkIcon url={link.url} />
                      <span><LinkText link={link} short /></span>
                    </a>
                  );
                })}
              </div>
            ) : (
              items.map((link) => (
                <a key={link.id} className="press row" href={`/go/${link.id}`}>
                  <LinkIcon url={link.url} />
                  <span><LinkText link={link} /></span>
                  <span className="go" aria-hidden="true">→</span>
                </a>
              ))
            )}
          </Fragment>
        ))}

        <footer>
          <span className="home-footer-text">DAFFARAIHAN.MY.ID</span>
          <input className="background-toggle" type="checkbox" id="pause-background" />
          <label className="background-toggle-label" htmlFor="pause-background">
            <span className="toggle-indicator" aria-hidden="true" />
            <T>Jeda animasi latar</T>
          </label>
          <ReferrerTracker />
        </footer>
      </main>
    </>
  );
}
