import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Morli Privacy Notice",
  description:
    "How Morli stores kids' Gujarati learning progress, optional parent accounts, and on-device voice practice.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-4 px-4 py-8">
      <h1 className="text-2xl font-extrabold text-ink">Morli Privacy Notice</h1>
      <p className="text-sm leading-relaxed text-soft">
        Morli is a Gujarati learning app for children. This notice explains what the app stores, what
        stays on the device, and how parents can delete data.
      </p>

      <section className="card flex flex-col gap-2 p-5">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#1488c4]">What Morli stores</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink">
          <li>
            A child&apos;s nickname or first name, optional age and learning track, avatar, and Gujarati
            learning progress (completed lessons, traced letters, stars, and XP).
          </li>
          <li>
            If a family chooses &ldquo;Try it now, no account,&rdquo; everything stays on the device and is
            never sent to a server.
          </li>
          <li>
            If a parent creates a free cloud account, Morli also stores the parent&apos;s email address and
            a hashed password so progress can sync across the family&apos;s devices. Account records live on
            Morli&apos;s Netlify backend.
          </li>
        </ul>
      </section>

      <section className="card flex flex-col gap-2 p-5">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#46a302]">Family promise</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink">
          <li>No ads, no ad trackers, no analytics SDKs, and no data brokers.</li>
          <li>Morli never sells, rents, or shares family data with advertisers or other third parties.</li>
          <li>No photos, location, contacts, or social feeds.</li>
          <li>
            Voice practice recordings from &ldquo;Say It! &amp; Compare&rdquo; stay in temporary memory on
            the device, are never saved to storage or uploaded, and vanish when the child leaves the card.
          </li>
        </ul>
      </section>

      <section className="card flex flex-col gap-2 p-5">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#c86d00]">Parents stay in control</h2>
        <p className="text-sm leading-relaxed text-ink">
          Parents can reset a child&apos;s progress or permanently delete the account and all stored child
          data from the grown-up Parent Guide inside the app. Account deletion removes the parent email,
          hashed password, recovery codes, and synced child profiles from Morli&apos;s servers.
        </p>
      </section>

      <p className="text-xs text-soft">
        Questions: open an issue on the Morli GitHub repository at github.com/nikhilpatel-md/morli.
      </p>
    </main>
  );
}
