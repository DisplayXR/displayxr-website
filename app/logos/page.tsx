import { Metadata } from "next";
import { PageLayout } from "@/components/layout/PageLayout";
import { CONTACT_EMAIL } from "@/lib/constants";

// The files live in public/logos/ and are linked from outside the site: never
// rename or remove one. In the file names, -dark means "for dark backgrounds"
// (white artwork) and -light means "for light backgrounds" (dark artwork).
// The PNGs are renders of the SVGs with a transparent background.
// Rules for this page: "TM" only, never the registered sign; no ownership line
// and no "works with" badge unless David approves one.

export const metadata: Metadata = {
  title: "Logos",
  description: "Download the DisplayXR logo, with the rules for using it.",
};

const logos = [
  { file: "displayxr-lockup-dark", name: "Logo with name", dark: true, png: "2165 × 768", width: 541, height: 192 },
  { file: "displayxr-lockup-light", name: "Logo with name", dark: false, png: "2165 × 768", width: 541, height: 192 },
  { file: "displayxr-mark-dark", name: "Symbol only", dark: true, png: "1024 × 1024", width: 512, height: 512 },
  { file: "displayxr-mark-light", name: "Symbol only", dark: false, png: "1024 × 1024", width: 512, height: 512 },
];

const rules = [
  "Use the files as they are. Don't change the colors, shape or proportions, and don't make the logo part of another logo.",
  "Write the name as DisplayXR, one word, with a capital D, X and R. Use DisplayXR™ at the first mention.",
  "You can say that your app runs on DisplayXR or that your display supports DisplayXR, when it does.",
  "Don't suggest that the DisplayXR project made, certified or endorses your product.",
  "Give your own product its own name. “Name for DisplayXR” is fine.",
];

const link = "text-accent hover:text-accent-hover underline underline-offset-2";

export default function LogosPage() {
  return (
    <PageLayout
      title="DisplayXR™ logos"
      description="Download the DisplayXR logo for articles, presentations, websites and products that work with DisplayXR."
    >
      <div className="space-y-16">
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {logos.map((l) => {
            const use = l.dark ? "For dark backgrounds" : "For light backgrounds";
            return (
              <li key={l.file} className="overflow-hidden rounded-lg border border-border bg-surface">
                <div
                  className={`flex h-56 items-center justify-center p-6 ${l.dark ? "bg-[#0a0a0a]" : "bg-white"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/logos/${l.file}.svg`}
                    alt={`DisplayXR ${l.name.toLowerCase()}, ${use.toLowerCase()}`}
                    width={l.width}
                    height={l.height}
                    className="h-auto max-h-full w-auto max-w-full"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border p-5">
                  <div>
                    <h2 className="font-semibold text-text-primary">{l.name}</h2>
                    <p className="text-sm text-text-secondary">{use}</p>
                  </div>
                  <div className="flex gap-5 text-sm">
                    <a href={`/logos/${l.file}.svg`} download className={link} aria-label={`Download SVG: ${l.name}, ${use.toLowerCase()}`}>
                      SVG
                    </a>
                    <a href={`/logos/${l.file}.png`} download className={link} aria-label={`Download PNG: ${l.name}, ${use.toLowerCase()}`}>
                      PNG ({l.png})
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <section className="max-w-2xl">
          <h2 className="mb-4 text-2xl font-semibold tracking-tight text-text-primary">Using the logo</h2>
          <ul className="list-disc space-y-3 pl-5 leading-relaxed text-text-secondary">
            {rules.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p className="mt-8 text-text-secondary">
            Questions:{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
              {CONTACT_EMAIL}
            </a>
          </p>
        </section>
      </div>
    </PageLayout>
  );
}
