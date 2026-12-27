import { Fragment } from "react";
import { LinkIcon } from "@/components/LinkIcon";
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
      <main className="home">
        <header className="hero">
          <div className="stage" id="hero3d" aria-hidden="true" suppressHydrationWarning>
            <span className="stage-fallback" />
          </div>
          <script type="module" async src="/hero3d-loader.js" />
          <h1>Daffa Raihan</h1>
          <p className="role">Full-stack developer · Jogja</p>
          <p className="motto" lang="en">
            Untangle it. Then ship it.
          </p>
        </header>

        {featured.map(([group, items]) => (
          <Fragment key={`featured-${group}`}>
            <GroupTitle group={group} items={items} />
            {items.map((link, index) => (
              <a
                key={link.id}
                className="press row featured"
                href={`/go/${link.id}`}
              >
                <LinkIcon url={link.url} />
                <span><LinkText link={link} /></span>
                <span className="go" aria-hidden="true">→</span>
              </a>
            ))}
          </Fragment>
        ))}

        {/* TODO: jadikan <a href="https://story.daffaraihan.my.id"> saat domainnya sudah hidup. */}
        <h2>
          <Bi id="Cerita" en="Story" />
        </h2>
        <div className="story">
          <span className="story-tag">
            <Bi id="Segera" en="Soon" />
          </span>
          <b>
            <Bi id="Cerita tentang saya" en="My story" />
          </b>
          <small>story.daffaraihan.my.id</small>
        </div>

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
            <T>Jeda animasi</T>
          </label>
          <ReferrerTracker />
        </footer>
      </main>
    </>
  );
}
