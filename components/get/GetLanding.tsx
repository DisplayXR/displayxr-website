"use client";

import { useSearchParams } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { useVisitorOS } from "@/lib/visitor-os";
import type {
  DownloadsData,
  Platform,
  ReleaseFile,
} from "@/lib/data/generated";
import { OSES, formatSize } from "@/lib/data/get";

// White on #2563eb is 5.2:1, as on /download.
const primaryBtn =
  "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#2563eb] px-5 font-semibold text-white transition-colors hover:bg-[#1d4ed8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-hover";
const secondaryBtn =
  "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-accent px-5 font-semibold text-text-primary transition-colors hover:bg-accent/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-hover";
const link =
  "text-accent-hover underline underline-offset-2 hover:text-text-primary";

/** Only http(s) URLs come back as a link; anything else is ignored. */
function parseFrom(raw: string | null): URL | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    return u.protocol === "https:" || u.protocol === "http:" ? u : null;
  } catch {
    return null;
  }
}

// The Android Browser keeps Chromium's package id (displayxr-browser-pvt docs/release-and-distribution.md).
const ANDROID_BROWSER_PACKAGE = "org.chromium.chrome";

// A stereo photo with no people (LEGO House), for checking 3D after an install.
export const TEST_PHOTO =
  "https://gallery.displayxr.org/p/9e0e2b14-35d9-5746-b631-54000f1ee7ba";

/** An Android link that opens the page in the DXR Browser; if it is missing, the page opens where it is. */
function androidOpenIn(u: URL): string {
  return `intent://${u.host}${u.pathname}${u.search}${u.hash}#Intent;scheme=${u.protocol.replace(":", "")};package=${ANDROID_BROWSER_PACKAGE};S.browser_fallback_url=${encodeURIComponent(u.href)};end`;
}

function Dl({
  f,
  label,
  primary,
}: {
  f: ReleaseFile;
  label: string;
  primary?: boolean;
}) {
  return (
    <span className="flex flex-col gap-1">
      <a
        href={f.url}
        data-umami-event="get-download"
        data-umami-event-file={f.file}
        className={primary ? primaryBtn : secondaryBtn}
      >
        <Download size={18} aria-hidden /> {label}
      </a>
      <span className="text-xs text-text-secondary">
        <span className="font-mono">{f.file}</span> · {formatSize(f.size)}
      </span>
    </span>
  );
}

function Step({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-4">
      <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-accent text-sm font-semibold text-accent-hover">
        {n}
      </span>
      <div className="flex min-w-0 flex-col gap-3">
        <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
        {children}
      </div>
    </li>
  );
}

function Steps({ os, data }: { os: Platform; data: DownloadsData }) {
  const bundle = data.installer?.files[os];
  const browser = data.browser?.files[os];
  const browserRel = data.browser?.releaseUrl;

  if (os === "Android") {
    const app = data.installer?.androidApp;
    return (
      <ol className="flex flex-col gap-8">
        <Step n={1} title="Install DisplayXR and the DXR Browser">
          {app ? (
            <Dl f={app} label="Download the installer app" primary />
          ) : (
            <a href="/download" className={link}>
              Get DisplayXR
            </a>
          )}
          {/* Play Protect / Chrome warning text: David approved 2026-12-24
              (Interlace #3724). Wording from phone-install; no version number. */}
          <p className="text-sm text-text-secondary">
            Android and Chrome may warn about the installer because it does not
            come from Google Play. In Chrome, &ldquo;File might be
            harmful&rdquo;: tap{" "}
            <strong className="text-text-primary">Download anyway</strong>. Play
            Protect, &ldquo;Harmful app blocked: DXR Dashboard&rdquo;: tap{" "}
            <strong className="text-text-primary">Install anyway</strong>. Only
            do this for the file you just downloaded from displayxr.org. Play
            Protect may offer to scan an app first. You can let it.
          </p>
          <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm text-text-secondary">
            <li>
              Open the downloaded file,{" "}
              <strong className="text-text-primary">DisplayXR-Installer</strong>,
              on the tablet. When Android asks, allow installs from this source.
              It installs an app called{" "}
              <strong className="text-text-primary">DXR Dashboard</strong>: open
              it.
            </li>
            <li>
              On Home, tap{" "}
              <strong className="text-text-primary">
                Allow this app to install apps
              </strong>
              , switch it on, and go back.
            </li>
            <li>
              Open the <strong className="text-text-primary">Components</strong>{" "}
              tab. On the DXR Browser row, tick{" "}
              <strong className="text-text-primary">
                Include in Update all
              </strong>{" "}
              (about 360 MB).
            </li>
            <li>
              Tap{" "}
              <strong className="text-text-primary">Install and update</strong>{" "}
              at the bottom. Android asks you to confirm each app: tap Install
              every time (about 10 times). If it shows &ldquo;App
              installed&rdquo;, tap Done, not Open. If an item fails, tap{" "}
              <strong className="text-text-primary">
                Retry download + install
              </strong>
              .
            </li>
            <li>When DisplayXR asks about notifications, tap Allow.</li>
            <li>
              Go back to the <strong className="text-text-primary">Home</strong>{" "}
              tab: when its red &ldquo;Restart needed&rdquo; card appears, restart
              the tablet, then unlock it.
            </li>
          </ol>
          {browser && (
            <p className="text-xs text-text-secondary">
              Already have DisplayXR?{" "}
              <a
                href={browser.url}
                className={link}
                data-umami-event="get-download"
                data-umami-event-file={browser.file}
              >
                Download only the Browser
              </a>
              .
            </p>
          )}
        </Step>
        <Step n={2} title="Check that 3D works">
          <p className="text-sm text-text-secondary">
            Open <strong className="text-text-primary">DXR Browser</strong> from
            the home screen. On its first start, tap Stay signed out, then No
            thanks. A link tapped in an email or chat opens your usual browser
            instead, which shows only 2D. In DXR Browser, open{" "}
            <a href={TEST_PHOTO} className={link}>
              this test photo
            </a>
            : it should show in 3D.
          </p>
          <p className="text-xs text-text-secondary">
            Viewing 3D needs no permission. The camera is only asked for if you
            take 3D photos yourself.
          </p>
        </Step>
      </ol>
    );
  }

  return (
    <ol className="flex flex-col gap-8">
      <Step n={1} title="Install DisplayXR">
        <p className="text-sm text-text-secondary">
          It sets up your spatial display.{" "}
          {os === "Linux"
            ? "Unpack the archive and run ./install.sh."
            : "Run the installer and keep the default choices."}
        </p>
        {bundle ? (
          <Dl f={bundle} label={`Download DisplayXR for ${os}`} primary />
        ) : (
          <a href="/download" className={link}>
            Get DisplayXR
          </a>
        )}
      </Step>
      <Step n={2} title="Install the DXR Browser">
        <p className="text-sm text-text-secondary">
          A web browser that shows 3D web pages in 3D (the DisplayXR Browser;
          its icon says DXR Browser). Install it after DisplayXR.
        </p>
        {browser ? (
          <Dl f={browser} label={`Download the Browser for ${os}`} />
        ) : os === "macOS" ? (
          // The newest browser release can lack the Mac .dmg (v1.15.1 did); the releases page has the latest that carries one.
          browserRel && (
            <p className="text-sm text-text-secondary">
              On the{" "}
              <a
                href={browserRel.replace(/\/tag\/[^/]+$/, "")}
                className={link}
              >
                Browser releases
              </a>{" "}
              page, download the newest{" "}
              <span className="font-mono">mac-arm64.dmg</span> (Apple silicon
              Macs).
            </p>
          )
        ) : (
          browserRel && (
            <a href={browserRel} className={link}>
              Browser releases
            </a>
          )
        )}
      </Step>
    </ol>
  );
}

/** Reads ?from= (needs a Suspense boundary around it). */
export function GetLandingFromQuery({ data }: { data: DownloadsData }) {
  const params = useSearchParams();
  return <GetLanding data={data} back={parseFrom(params.get("from"))} />;
}

/** The page itself; also the Suspense fallback, with no "Back to". */
export function GetLanding({
  data,
  back = null,
}: {
  data: DownloadsData;
  back?: URL | null;
}) {
  const os = useVisitorOS();
  const shown: Platform | null = os && os !== "iOS" ? os : null;

  return (
    <div className="flex max-w-3xl flex-col gap-10">
      {back && (
        <a
          href={back.href}
          className={`${link} inline-flex items-center gap-1.5 self-start text-sm`}
        >
          <ArrowLeft size={16} aria-hidden /> Back to {back.hostname}
        </a>
      )}

      {os !== "iOS" && (
        <section
          aria-labelledby="have-h"
          className="rounded-xl border border-border bg-surface p-6"
        >
          <h2
            id="have-h"
            className="mb-2 text-lg font-semibold text-text-primary"
          >
            Already installed?
          </h2>
          <p className="text-sm text-text-secondary">
            Open this page in the{" "}
            <strong className="text-text-primary">DXR Browser</strong>, not your
            usual browser. A link from email or chat opens in the usual one.
          </p>
          {back && os === "Android" && (
            <a
              href={androidOpenIn(back)}
              data-umami-event="get-open-in-dxr"
              className={`${primaryBtn} mt-4`}
            >
              Open {back.hostname} in DXR Browser
            </a>
          )}
        </section>
      )}

      {os === "iOS" ? (
        <p className="rounded-xl border border-border bg-surface p-6 text-text-secondary">
          3D web pages aren&apos;t available on iPhone or iPad. The page works
          in 2D here. To see it in 3D, open it on a Windows PC, Mac, Linux PC or
          Android tablet with a spatial display.
        </p>
      ) : shown ? (
        <section
          aria-labelledby="steps-h"
          className="rounded-2xl border border-border bg-surface p-6 md:p-8"
        >
          <h2
            id="steps-h"
            className="mb-6 text-2xl font-semibold text-text-primary"
          >
            For {OSES.find((o) => o.id === shown)?.label ?? shown}
          </h2>
          <Steps os={shown} data={data} />
        </section>
      ) : null}

      {back && shown && (
        <p className="text-sm text-text-secondary">
          When both are installed, open{" "}
          <a href={back.href} className={link}>
            {back.hostname}
          </a>{" "}
          in the DXR Browser.
        </p>
      )}

      <details
        className="group rounded-xl border border-border bg-surface px-6"
        open={!shown && os !== "iOS"}
      >
        <summary className="flex min-h-[56px] cursor-pointer items-center font-semibold text-text-primary">
          {shown ? "Other systems" : "Choose your system"}
        </summary>
        <div className="flex flex-col gap-10 pb-6">
          {OSES.filter((o) => o.id !== shown).map((o) => (
            <section key={o.id} aria-label={o.label}>
              <h3 className="mb-4 text-xl font-semibold text-text-primary">
                {o.label}
              </h3>
              <Steps os={o.id} data={data} />
            </section>
          ))}
        </div>
      </details>

      <p className="text-sm text-text-secondary">
        No spatial display? The page already works on your screen, in 2D. More
        about the{" "}
        <a href="/browser" className={link}>
          DisplayXR Browser
        </a>
        , or{" "}
        <a href="/download" className={link}>
          every download
        </a>
        .
      </p>
    </div>
  );
}
