#!/usr/bin/env node
// Pulls mechanically-derivable facts from the DisplayXR org and writes them to
// lib/data/generated/*.json (+ icons into public/). The website's authored TSX
// imports these and merges editorial fields by id. See docs/org-sync.md.
//
// Run:  node scripts/sync-org.mjs        (uses GITHUB_TOKEN, else `gh auth token`)
// CI:   .github/workflows/sync-org.yml runs this and PRs the diff.
//
// Design rules:
//  - Deterministic output (no timestamps) so "nothing changed" => empty git diff.
//  - "Absent" and "unreachable" are different answers. A 404 (no release, no
//    manifest, no icon) is a fact about the org and is written out. Any other
//    failure (5xx, rate limit, network) means GitHub did not answer: it is
//    recorded as a failure, and a run with any failure writes NOTHING and exits
//    non-zero, so the previous generated files and assets stay live (#57).
//  - Assets are staged and swapped into public/ only after a clean run.
//  - A run that drops more than MAX_DEMO_DROP demos is refused unless
//    SYNC_ALLOW_SHRINK=1 (the workflow sets it on a manual dispatch).

import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync, renameSync, existsSync, readFileSync } from "node:fs";
import { dirname, basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const GEN = join(ROOT, "lib/data/generated");
const PUB = join(ROOT, "public");
// Assets land here during the run and replace public/{demos,engines} only once
// every adapter has answered.
const STAGE = join(ROOT, ".sync-stage");
const ASSET_DIRS = ["demos", "engines"];
const MAX_DEMO_DROP = 1;
const ORG = "DisplayXR";

// ── auth ────────────────────────────────────────────────────────────────────
const TOKEN =
  process.env.GITHUB_TOKEN ||
  process.env.GH_TOKEN ||
  (() => {
    try {
      return execSync("gh auth token", { encoding: "utf8" }).trim();
    } catch {
      return "";
    }
  })();
if (!TOKEN) {
  console.error("No token: set GITHUB_TOKEN or run `gh auth login`.");
  process.exit(1);
}

// ── http helpers ──────────────────────────────────────────────────────────────
const warnings = [];
const warn = (m) => {
  warnings.push(m);
  console.warn("  ! " + m);
};
// Non-404 errors: GitHub did not answer, so we cannot tell what the org looks
// like. Any entry here aborts the run before anything is written.
const failures = [];
const fail = (m) => {
  failures.push(m);
  console.error("  ✗ " + m);
};

class HttpError extends Error {
  constructor(what, status) {
    super(`${what} -> ${status}`);
    this.status = status;
  }
}
// Only an HTTP 404 means "it isn't there". A thrown fetch (network), a 403
// rate limit, a 5xx or any other status is a failure to find out.
const isNotFound = (e) => e instanceof HttpError && e.status === 404;
// warn() for a real answer about the org (absent, or a malformed manifest that
// a source repo has to fix), fail() for "GitHub did not answer".
const report = (m, e) =>
  (isNotFound(e) || e instanceof SyntaxError ? warn : fail)(`${m} — ${e.message}`);

// GitHub sometimes answers 5xx for a few minutes, for some files and not others.
// Without a retry one such answer among ~100 requests drops the whole refresh.
async function get(url, init) {
  for (let i = 0; ; i++) {
    let res, err;
    try {
      res = await fetch(url, init);
    } catch (e) {
      err = e;
    }
    if (i === 5 || (res && res.status < 500)) {
      if (err) throw err;
      return res;
    }
    await new Promise((done) => setTimeout(done, 1000 * 2 ** i));
  }
}

async function api(path) {
  const res = await get("https://api.github.com" + path, {
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "displayxr-website-sync",
    },
  });
  if (!res.ok) throw new HttpError(`GET ${path}`, res.status);
  return res.json();
}

async function apiAllPages(path) {
  const out = [];
  for (let page = 1; page < 20; page++) {
    const sep = path.includes("?") ? "&" : "?";
    const batch = await api(`${path}${sep}per_page=100&page=${page}`);
    if (!Array.isArray(batch) || batch.length === 0) break;
    out.push(...batch);
    if (batch.length < 100) break;
  }
  return out;
}

async function raw(repo, path, ref = "main") {
  const res = await get(
    `https://raw.githubusercontent.com/${ORG}/${repo}/${ref}/${path}`,
  );
  if (!res.ok) throw new HttpError(`raw ${repo}/${path}`, res.status);
  return res.text();
}

async function rawJson(repo, path, ref = "main") {
  return JSON.parse(await raw(repo, path, ref));
}

async function tree(repo, ref = "main") {
  const t = await api(`/repos/${ORG}/${repo}/git/trees/${ref}?recursive=1`);
  return (t.tree || []).map((n) => n.path);
}

async function latestRelease(repo) {
  try {
    const r = await api(`/repos/${ORG}/${repo}/releases/latest`);
    return {
      tag: r.tag_name,
      releaseUrl: r.html_url,
      releaseDate: (r.published_at || "").slice(0, 10),
      assets: (r.assets || []).map((a) => a.name),
      assetFiles: (r.assets || []).map((a) => ({ name: a.name, url: a.browser_download_url })),
    };
  } catch (e) {
    if (isNotFound(e)) return null; // no release yet (e.g. displayxr-unreal-test)
    throw e;
  }
}

// Resolve one specific release by tag. Needed wherever versions.json pins a
// tag, because /releases/latest is a different question — it answers "newest
// published", and a pin deliberately lags the newest release (the auto-bump
// moves it only when a component release dispatches it), so the two disagree
// routinely. Without this, a card can show the pinned version next to some
// other release's date and url.
async function releaseByTag(repo, tag) {
  try {
    const r = await api(`/repos/${ORG}/${repo}/releases/tags/${tag}`);
    return {
      tag: r.tag_name,
      releaseUrl: r.html_url,
      releaseDate: (r.published_at || "").slice(0, 10),
      assets: (r.assets || []).map((a) => a.name),
      assetFiles: (r.assets || []).map((a) => ({ name: a.name, url: a.browser_download_url })),
    };
  } catch (e) {
    if (isNotFound(e)) return null; // tag not published (yet) — caller falls back
    throw e;
  }
}

// Download a binary asset into the stage dir and return the web path it will
// live at once the stage is swapped into public/.
async function fetchAsset(repo, repoPath, destDir) {
  const url = `https://raw.githubusercontent.com/${ORG}/${repo}/main/${repoPath}`;
  const res = await get(url);
  if (!res.ok) throw new HttpError(`asset ${repo}/${repoPath}`, res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  const file = basename(repoPath);
  const absDir = join(STAGE, destDir);
  mkdirSync(absDir, { recursive: true });
  writeFileSync(join(absDir, file), buf);
  return `/${destDir}/${file}`; // public path
}

const sortByName = (a, b) => a.name.localeCompare(b.name);
const writeGen = (name, data) => {
  mkdirSync(GEN, { recursive: true });
  writeFileSync(join(GEN, name), JSON.stringify(data, null, 2) + "\n");
  console.log(`  → lib/data/generated/${name}`);
};

// ── config ────────────────────────────────────────────────────────────────────
// Non-demo bundle components. Version comes from versions.json where present,
// else the repo's latest release. `platforms` is DERIVED from the release's
// installable assets (see platformOf); the string here is only the fallback
// for a release with no recognisable assets. It used to be the source of truth
// and drifted — the browser read "Windows · Android" while shipping a .deb.
const COMPONENTS = [
  { id: "runtime", vkey: "runtime", repo: "displayxr-runtime", name: "DisplayXR Runtime", platforms: "Windows · macOS" },
  { id: "shell", vkey: "shell", repo: "displayxr-shell-releases", name: "DisplayXR Shell", platforms: "Windows" },
  { id: "leia_plugin", vkey: "leia_plugin", repo: "displayxr-leia-plugin", name: "Leia SR Plug-in", platforms: "Windows" },
  { id: "mcp_tools", vkey: "mcp_tools", repo: "displayxr-mcp", name: "DisplayXR MCP Tools", platforms: "Windows · macOS" },
  // The browser is in versions.json (it ships an installer the orchestrator can
  // chain), but it is NOT in the all-in-one bundle and is opt-in on the dev
  // orchestrator — a full standalone browser is not part of the display stack
  // the default install lays down. Its pin is `vX.Y.Z` from v1.0.0 (releases up
  // to preview-0.1.35 used `preview-X.Y.Z`), and its releases are ordinary
  // non-pre-releases, so it resolves like every other component.
  { id: "browser", vkey: "browser", repo: "displayxr-browser", name: "DisplayXR Browser", platforms: "Windows · Android" },
  { id: "installer", vkey: null, repo: "displayxr-installer", name: "All-in-one Installer", platforms: "Windows · macOS" },
];

// Engine plugins (intentionally NOT in versions.json). Version from in-tree
// manifest; logo from the *-test sibling (PNG) or the plugin Resources/ fallback.
const ENGINES = [
  {
    id: "unity",
    name: "Unity",
    repo: "displayxr-unity",
    // displayxr-unity-test was archived 2026-07-08 and consolidated, along with
    // its three sibling test repos, into the displayxr-unity-samples monorepo.
    // Pointing at the archive shipped an archived repo behind /demos's
    // "Demo project" link.
    testRepo: "displayxr-unity-samples",
    versionFrom: { kind: "package-json", path: "package.json" },
    logo2d: {
      repo: "displayxr-unity-samples",
      path: "samples/birp-multipass/Assets/XR/DisplayXR-test_logo_2d_512x512.png",
    },
  },
  {
    id: "unreal",
    name: "Unreal",
    repo: "displayxr-unreal",
    testRepo: "displayxr-unreal-test",
    versionFrom: { kind: "uplugin", path: "DisplayXR.uplugin" },
    // The shell logos ship as .uasset (not web-usable); unreal-test also commits
    // a PNG export of the 2D logo alongside them, mirroring displayxr-unity-test.
    logo2d: { repo: "displayxr-unreal-test", path: "Content/Icons/DisplayXRTest_logo_2d_512x512.png" },
  },
  {
    id: "godot",
    name: "Godot",
    repo: "displayxr-godot",
    // No separate test repo: the sample scene lives in the plug-in repo's project/.
    testRepo: "displayxr-godot",
    // A plain VERSION file; the minimum engine is in the README, not a manifest.
    versionFrom: { kind: "version-file", path: "VERSION", engineVersion: "Godot 4.8+" },
    logo2d: { repo: "displayxr-godot", path: "project/icon.png" },
  },
];

const ADR_SOURCES = [
  { repo: "displayxr-runtime", prefix: "docs/adr/" },
  { repo: "displayxr-unreal", prefix: "Docs/DisplayXR/adr/" },
];

// Installable asset → platform, by suffix. Libraries (.aar) and checksums are
// not installers, so they say nothing about where a user can run the thing.
const PLATFORM_ORDER = ["Windows", "macOS", "Linux", "Android"];
function platformOf(name) {
  const n = name.toLowerCase();
  if (/\.(exe|msi|msix)$/.test(n)) return "Windows";
  if (/\.(pkg|dmg)$/.test(n)) return "macOS";
  if (/\.apk$/.test(n)) return "Android";
  if (/\.(deb|rpm|appimage)$/.test(n)) return "Linux";
  if (/\.(tar\.gz|tgz|zip)$/.test(n)) {
    if (/android/.test(n)) return "Android";
    if (/linux/.test(n)) return "Linux";
  }
  return null;
}

// One direct download per platform (first matching asset wins, in release
// order), so the site can offer a one-click button instead of a releases page.
function downloadsOf(files = []) {
  const byPlatform = new Map();
  for (const f of files) {
    const p = platformOf(f.name);
    if (p && !byPlatform.has(p)) byPlatform.set(p, { platform: p, file: f.name, url: f.url });
  }
  return PLATFORM_ORDER.filter((p) => byPlatform.has(p)).map((p) => byPlatform.get(p));
}


// ── /download ("Get DisplayXR") ───────────────────────────────────────────────
// Everything the download page shows that can be derived: the bundle's file per
// OS, the browser's, every part the bundle chains (at its versions.json pin) and
// the add-ons that are NOT in the bundle. Sizes come from the release assets;
// Windows sizes and the signer are cross-read from the signed catalog feed, so
// the page never shows a version neither source carries. What each bundle
// INSTALLS is authored (lib/data/get.ts): it is checked against the bundle
// build scripts and the released files, not derivable from asset names.
const CATALOG_FEED = "https://updates.displayxr.org/catalog/v2/stable.json";

async function releaseFull(repo, tag) {
  try {
    const r = await api(`/repos/${ORG}/${repo}/releases/${tag ? `tags/${tag}` : "latest"}`);
    return {
      tag: r.tag_name,
      version: r.tag_name.replace(/^v/, ""),
      releaseUrl: r.html_url,
      files: (r.assets || []).map((a) => ({ name: a.name, url: a.browser_download_url, size: a.size })),
    };
  } catch {
    return null;
  }
}

// One installer per OS. `prefer` breaks ties (the runtime's Android release
// carries a generic and a display-vendor APK; only the vendor one shows 3D on
// the supported tablets). Libraries (.aar), checksums and sources are skipped.
function pickPerOs(files = [], prefer = {}) {
  const tests = {
    Windows: (n) => /\.(exe|msi)$/.test(n),
    macOS: (n) => /\.(pkg|dmg)$/.test(n),
    Linux: (n) => /\.deb$/.test(n) || (/linux/.test(n) && /\.(tar\.gz|tgz)$/.test(n)),
    Android: (n) => /\.apk$/.test(n) || (/android/.test(n) && /\.zip$/.test(n)),
  };
  const out = {};
  for (const os of PLATFORM_ORDER) {
    const cands = files.filter((f) => tests[os](f.name.toLowerCase()));
    if (!cands.length) continue;
    const p = prefer[os];
    const best = (p && cands.find((f) => p.test(f.name))) || (os === "Linux" && cands.find((f) => /\.deb$/.test(f.name))) || cands[0];
    out[os] = { file: best.name, url: best.url, size: best.size };
  }
  return out;
}

// A browser release may leave out an OS whose build is not ready (v1.15.2 has no
// Linux package). The browser's update feed names the current version per OS, so
// that OS keeps its older download instead of losing it. `version` is set only on
// such a file: it differs from the release's own version.
const BROWSER_FEED = "https://updates.displayxr.org/feed.json";
const FEED_OS = { windows: "Windows", macos: "macOS", linux: "Linux", android: "Android" };
let browserFeed;
async function olderBrowserFiles(have) {
  browserFeed ??= (async () => {
    const res = await get(BROWSER_FEED);
    if (!res.ok) throw new Error(`${BROWSER_FEED} -> ${res.status}`);
    return (await res.json()).platforms || {};
  })();
  const out = {};
  for (const [key, p] of Object.entries(await browserFeed)) {
    const os = FEED_OS[key];
    if (!os || have.includes(os) || !p?.url || !p?.version) continue;
    if (!p.url.startsWith(`https://github.com/${ORG}/displayxr-browser/releases/download/`)) continue;
    out[os] = { file: basename(new URL(p.url).pathname), url: p.url, size: p.size, version: p.version };
  }
  return out;
}

const PARTS = [
  { id: "runtime", vkey: "runtime", repo: "displayxr-runtime", prefer: { Android: /-Leia-/ } },
  { id: "leia_plugin", vkey: "leia_plugin", repo: "displayxr-leia-plugin" },
  { id: "conversion_open", vkey: "conversion_open", repo: "displayxr-conversion-open" },
  { id: "leia_conversion", vkey: "leia_conversion", repo: "displayxr-leia-conversion" },
  { id: "mcp_tools", vkey: "mcp_tools", repo: "displayxr-mcp" },
  { id: "gauss_demo", vkey: "gauss_demo", repo: "displayxr-demo-gaussiansplat" },
  { id: "modelviewer_demo", vkey: "modelviewer_demo", repo: "displayxr-demo-modelviewer" },
  { id: "mediaplayer_demo", vkey: "mediaplayer_demo", repo: "displayxr-demo-mediaplayer" },
];
// Not in the bundle by default. A repo with no release yet is written with version null.
const ADDONS = [
  // Optional demos (David, 2026-11-30): unticked in the bundle, downloaded on
  // Windows when ticked, left out of the Linux tarball (displayxr-installer).
  { id: "avatar_demo", vkey: "avatar_demo", repo: "displayxr-demo-avatar" },
  { id: "earthview_demo", vkey: "earthview_demo", repo: "displayxr-demo-earthview" },
  { id: "shell", vkey: "shell", repo: "displayxr-shell-releases" },
  { id: "tracking_open", vkey: null, repo: "displayxr-tracking-open" },
  { id: "ultraleap", vkey: "ultraleap", repo: "displayxr-ultraleap" },
  // Shares its repo with the open converter (v* tags), so pick by tag prefix.
  // The runtime catalog row `open-conversion-model-builder` pins it (runtime #2890).
  { id: "model_builder", vkey: null, repo: "displayxr-conversion-open", tagPrefix: "model-builder-v" },
];

async function buildDownloads(versions) {
  let feed = null;
  try {
    const res = await get(CATALOG_FEED);
    if (!res.ok) throw new Error(String(res.status));
    feed = await res.json();
  } catch (e) {
    warn(`catalog feed — ${e.message}`);
  }
  const feedByFile = new Map();
  for (const it of feed?.items || []) {
    const a = it.assets?.["windows-x64"];
    if (a?.file) feedByFile.set(a.file, { size: a.size, signer: a.signature?.signer || null });
  }
  const signer = feed?.publishers?.displayxr?.signers?.["windows-x64"]?.[0]?.subject_cn || null;
  // A Windows file the feed carries takes the feed's size (same bytes, signed list).
  const withFeed = (per) => {
    if (per.Windows && feedByFile.has(per.Windows.file)) per.Windows.size = feedByFile.get(per.Windows.file).size;
    return per;
  };
  const resolve = async (repo, pin) => (pin && (await releaseFull(repo, pin))) || (await releaseFull(repo, null));

  const inst = await releaseFull("displayxr-installer", null);
  if (!inst) warn("displayxr-installer: no release");
  const bundle = inst ? pickPerOs(inst.files, { Android: /\.zip$/ }) : {};
  // files.Android is the USB bundle ZIP, never the on-device installer app
  // (that is androidApp). A vX.Y.Z installer release may carry no Android zip:
  // the zip then ships as its own android-bundle-<date> release, so fall back
  // to the rolling android-bundle-latest asset (ANDROID_BUNDLE in lib/constants.ts).
  if (bundle.Android && !/\.zip$/i.test(bundle.Android.file)) delete bundle.Android;
  if (inst && !bundle.Android) {
    const rolling = await releaseFull("displayxr-installer", "android-bundle-latest");
    const z = rolling?.files.find((f) => f.name === "displayxr-tablet-bundle.zip");
    if (z) bundle.Android = { file: z.name, url: z.url, size: z.size };
  }
  for (const os of PLATFORM_ORDER) if (inst && !bundle[os]) warn(`installer ${inst.tag}: no ${os} bundle asset`);
  const androidApp = inst?.files.find((f) => /^DisplayXR-Installer-.*\.apk$/.test(f.name)) || null;
  const sums = inst?.files.find((f) => f.name === "SHA256SUMS") || null;
  // What the bundle CONTAINS is frozen at its tag: read the installer's own
  // versions.json at that tag, never runtime main (which moves with every single
  // release, e.g. runtime 2.78.1 while bundle 2.9.67 carries 2.78.0). Unreadable
  // = show no version rather than a wrong one.
  let bundleRuntime = null;
  if (inst) {
    try {
      bundleRuntime = ((await rawJson("displayxr-installer", "versions.json", inst.tag)).runtime || "").replace(/^v/, "") || null;
    } catch (e) {
      warn(`displayxr-installer ${inst.tag}: versions.json — ${e.message}`);
    }
  }

  const br = await resolve("displayxr-browser", versions.browser);
  const brFiles = br ? withFeed(pickPerOs(br.files)) : {};
  if (br) Object.assign(brFiles, await olderBrowserFiles(Object.keys(brFiles)));
  const parts = [];
  for (const p of PARTS) {
    const rel = await resolve(p.repo, versions[p.vkey]);
    if (!rel) { warn(`${p.repo}: no release`); continue; }
    parts.push({ id: p.id, repo: p.repo, version: rel.version, releaseUrl: rel.releaseUrl, files: withFeed(pickPerOs(rel.files, p.prefer)) });
  }
  const addons = [];
  for (const a of ADDONS) {
    let rel;
    if (a.tagPrefix) {
      let tag = null;
      try {
        const list = await api(`/repos/${ORG}/${a.repo}/releases?per_page=50`);
        tag = (Array.isArray(list) ? list : []).find((r) => !r.draft && !r.prerelease && r.tag_name.startsWith(a.tagPrefix))?.tag_name || null;
      } catch (e) {
        warn(`${a.repo}: releases — ${e.message}`);
      }
      rel = tag ? await releaseFull(a.repo, tag) : null;
      if (rel) rel.version = rel.tag.slice(a.tagPrefix.length);
      else warn(`${a.repo}: no ${a.tagPrefix}* release`);
    } else {
      rel = await resolve(a.repo, a.vkey ? versions[a.vkey] : null);
    }
    addons.push({
      id: a.id, repo: a.repo,
      repoUrl: `https://github.com/${ORG}/${a.repo}`,
      version: rel?.version || null, releaseUrl: rel?.releaseUrl || null,
      files: rel ? withFeed(pickPerOs(rel.files)) : {},
    });
  }
  return {
    installer: inst ? { version: inst.version, releaseUrl: inst.releaseUrl, files: withFeed(bundle), androidApp: androidApp && { file: androidApp.name, url: androidApp.url, size: androidApp.size }, checksumsUrl: sums?.url || null } : null,
    runtimeVersion: bundleRuntime,
    browser: br ? { version: br.version, releaseUrl: br.releaseUrl, files: brFiles } : null,
    windowsSigner: signer,
    parts,
    addons,
  };
}

// ── adapters ──────────────────────────────────────────────────────────────────
async function buildComponents(versions) {
  const out = [];
  for (const c of COMPONENTS) {
    try {
      out.push(await buildComponent(c, versions));
    } catch (e) {
      // A failed lookup would publish `downloads: []` and the /download page
      // would lose its direct installer links.
      fail(`${c.repo}: component release lookup — ${e.message}`);
    }
  }
  return out;
}

async function buildComponent(c, versions) {
  // Where a pin exists it is the answer, so resolve THAT release for the url
  // and date too — otherwise a card can show the pinned version next to some
  // other release's date. Fall back to /releases/latest when the pinned tag
  // is not published (or the component has no pin at all).
  const pinned = (c.vkey && versions[c.vkey]) || null;
  const rel = (pinned && (await releaseByTag(c.repo, pinned))) || (await latestRelease(c.repo));
  const version = pinned || rel?.tag || null;
  if (!version) warn(`no version for component ${c.id}`);
  let downloads = downloadsOf(rel?.assetFiles);
  if (c.id === "browser") {
    const older = await olderBrowserFiles(downloads.map((d) => d.platform));
    downloads = PLATFORM_ORDER.flatMap((os) => {
      const own = downloads.find((d) => d.platform === os);
      return own ? [own] : older[os] ? [{ platform: os, file: older[os].file, url: older[os].url }] : [];
    });
  }
  if (rel && downloads.length === 0) warn(`${c.repo}: no installable assets — platforms fall back to config`);
  return {
    id: c.id,
    name: c.name,
    version,
    releaseUrl: rel?.releaseUrl || `https://github.com/${ORG}/${c.repo}/releases/latest`,
    releaseDate: rel?.releaseDate || null,
    platforms: downloads.length ? downloads.map((d) => d.platform).join(" · ") : c.platforms,
    downloads,
    repoUrl: `https://github.com/${ORG}/${c.repo}`,
  };
}

// DisplayXR Play, Android lane: assets are per GAME, not per platform. The
// release scheme (see that repo's README) fixes the names: one
// `<game>-mod-<version>.zip` per game plus the companion app apk once. The
// newest non-draft release counts, prereleases included (the lane ships as
// prereleases until M2), which is why this does not use /releases/latest.
const PLAY_ANDROID_REPO = "displayxr-play-android";
// DXR Play for Windows: one signed setup exe per release, published as "latest".
const PLAY_WINDOWS_REPO = "displayxr-play";
async function buildPlayWindows() {
  let rel = null;
  try {
    const list = await api(`/repos/${ORG}/${PLAY_WINDOWS_REPO}/releases?per_page=10`);
    rel =
      (list || []).find(
        (r) => !r.draft && !r.prerelease && (r.assets || []).some((a) => /^DXRPlaySetup-.*\.exe$/i.test(a.name)),
      ) || null;
  } catch (e) {
    report(`${PLAY_WINDOWS_REPO}: releases`, e);
  }
  const exe = (rel?.assets || []).find((a) => /^DXRPlaySetup-.*\.exe$/i.test(a.name));
  if (!exe) warn(`${PLAY_WINDOWS_REPO}: no release with a DXRPlaySetup-<version>.exe asset`);
  return {
    version: rel?.tag_name || null,
    releaseUrl: rel?.html_url || `https://github.com/${ORG}/${PLAY_WINDOWS_REPO}/releases`,
    releaseDate: (rel?.published_at || "").slice(0, 10) || null,
    repoUrl: `https://github.com/${ORG}/${PLAY_WINDOWS_REPO}`,
    installer: exe ? { file: exe.name, url: exe.browser_download_url } : null,
  };
}

async function buildPlay() {
  let rel = null;
  try {
    const list = await api(`/repos/${ORG}/${PLAY_ANDROID_REPO}/releases?per_page=10`);
    rel = (list || []).find((r) => !r.draft) || null;
  } catch (e) {
    report(`${PLAY_ANDROID_REPO}: releases`, e);
  }
  const files = (rel?.assets || []).map((a) => ({ name: a.name, url: a.browser_download_url }));
  const games = [];
  let companion = null;
  for (const f of files) {
    const m = f.name.match(/^(.+?)-mod-(\d+\.\d+\.\d+)\.zip$/i);
    if (m) games.push({ slug: m[1], version: m[2], file: f.name, url: f.url });
    else if (/\.apk$/i.test(f.name) && !companion) companion = { file: f.name, url: f.url };
  }
  if (rel && games.length === 0) warn(`${PLAY_ANDROID_REPO}: no <game>-mod-<version>.zip asset`);
  return {
    android: {
      version: rel?.tag_name || null,
      releaseUrl: rel?.html_url || `https://github.com/${ORG}/${PLAY_ANDROID_REPO}/releases`,
      releaseDate: (rel?.published_at || "").slice(0, 10) || null,
      repoUrl: `https://github.com/${ORG}/${PLAY_ANDROID_REPO}`,
      companion,
      games,
    },
    windows: await buildPlayWindows(),
  };
}

async function buildDemos(demoRepos) {
  const out = [];
  for (const repo of demoRepos) {
    try {
      const paths = await tree(repo);
      const manifests = paths.filter((p) => /displayxr\/[^/]+\.displayxr\.json$/.test(p));
      if (manifests.length === 0) {
        warn(`${repo}: no *.displayxr.json manifest — skipped`);
        continue;
      }
      // Prefer the windows manifest for a stable pick across platforms.
      const mPath = manifests.find((p) => p.startsWith("windows/")) || manifests.sort()[0];
      const m = await rawJson(repo, mPath);
      const dir = dirname(mPath);
      const destDir = join("demos", repo);

      // 2D icon only — this is a flat (non-stereo) website, so the manifest's
      // icon_3d (sbs-lr) asset is intentionally not pulled.
      let icon = null;
      if (m.icon) {
        try {
          icon = await fetchAsset(repo, `${dir}/${m.icon}`, destDir);
        } catch (e) {
          report(`${repo}: icon ${m.icon}`, e);
        }
      }
      const rel = await latestRelease(repo);
      out.push({
        id: repo.replace(/^displayxr-demo-/, ""),
        repo,
        name: m.name || repo,
        description: m.description || "",
        category: m.category || "demo",
        type: m.type || null,
        icon,
        repoUrl: `https://github.com/${ORG}/${repo}`,
        releaseUrl: rel?.releaseUrl || null,
        tag: rel?.tag || null,
      });
    } catch (e) {
      // A 404 is the tree or manifest really being gone; anything else would
      // silently drop a live demo from the site.
      report(`${repo}: demo adapter failed`, e);
    }
  }
  return out.sort(sortByName);
}

async function buildEngines() {
  const out = [];
  for (const e of ENGINES) {
    try {
      let version = null,
        engineVersion = null;
      if (e.versionFrom.kind === "package-json") {
        const pkg = await rawJson(e.repo, e.versionFrom.path);
        version = pkg.version ? `v${pkg.version}` : null;
        engineVersion = pkg.unity ? `Unity ${pkg.unity}` : null;
      } else if (e.versionFrom.kind === "uplugin") {
        const up = await rawJson(e.repo, e.versionFrom.path);
        version = up.VersionName ? `v${up.VersionName}` : null;
        engineVersion = up.EngineVersion ? `UE ${up.EngineVersion}` : null;
      } else if (e.versionFrom.kind === "version-file") {
        const v = (await raw(e.repo, e.versionFrom.path)).trim();
        version = v ? `v${v}` : null;
        engineVersion = e.versionFrom.engineVersion ?? null;
      }
      const repoMeta = await api(`/repos/${ORG}/${e.repo}`);
      const rel = await latestRelease(e.repo);

      let logo = null;
      const destDir = join("engines", e.id);
      if (e.logo2d) {
        try {
          logo = await fetchAsset(e.logo2d.repo, e.logo2d.path, destDir);
        } catch (err) {
          report(`${e.id}: logo2d`, err);
        }
      }
      out.push({
        id: e.id,
        name: e.name,
        // Show the released tag when there is one, so the version and its
        // release link always agree; the manifest on main runs ahead of the
        // last release (Unreal showed v0.10.0 next to a v0.9.4 link).
        version: rel?.tag || version || null,
        engineVersion,
        description: repoMeta.description || "",
        repoUrl: `https://github.com/${ORG}/${e.repo}`,
        testRepoUrl: `https://github.com/${ORG}/${e.testRepo}`,
        releaseUrl: rel?.releaseUrl || null,
        logo,
      });
    } catch (err) {
      // Engines are a fixed list, so even a 404 (moved manifest, renamed repo)
      // is a config bug to fix, not "this engine is gone": never drop one.
      fail(`${e.id}: engine adapter failed — ${err.message}`);
    }
  }
  return out;
}

// Fallback grouping, used only if the mirror has no extensions.json yet.
function extGroup(name) {
  if (/window_binding|surface_binding|gl_binding/.test(name)) return "windowing";
  if (/workspace|app_launcher|file_dialog/.test(name)) return "workspace";
  if (/mcp/.test(name)) return "agent";
  if (/capture/.test(name)) return "capture";
  if (/view_rig|zone|weave|depth_budget/.test(name)) return "rendering";
  return "display";
}

// The mirror publishes extensions.json — name, group, title, summary,
// specVersion, header, specUrl — generated by the runtime's
// scripts/gen_extensions_index.py from the headers joined to its hand-written
// docs/specs/extensions/index.json. Prefer it: the header-filename scan below
// can only guess the group, and cannot tell an extension header from a shared
// one (it used to list XR_DXR_result_codes, which is not an extension).
async function buildExtensions() {
  try {
    const published = await rawJson("displayxr-extensions", "extensions.json");
    if (Array.isArray(published) && published.length) {
      return published
        .map((e) => ({
          name: e.name,
          title: e.title ?? e.name,
          summary: e.summary ?? "",
          group: e.group ?? extGroup(e.name),
          specVersion: e.specVersion ?? null,
          header: e.header ?? `include/openxr/${e.name}.h`,
          specUrl: e.specUrl ?? null,
        }))
        .sort(sortByName);
    }
    warn("displayxr-extensions/extensions.json empty — falling back to header scan");
  } catch (e) {
    // Only a missing file justifies the guessed-group fallback.
    if (!isNotFound(e)) throw e;
    warn(`displayxr-extensions/extensions.json — ${e.message} (falling back to header scan)`);
  }

  const paths = await tree("displayxr-extensions");
  const names = paths
    .filter((p) => /\/XR_(?:EXT|DXR)_[^/]+\.h$/.test(p))
    .map((p) => basename(p).replace(/\.h$/, ""))
    .filter((n) => n !== "XR_DXR_result_codes");
  return [...new Set(names)].sort().map((name) => ({
    name,
    title: name,
    summary: "",
    group: extGroup(name),
    specVersion: null,
    header: `include/openxr/${name}.h`,
    specUrl: null,
  }));
}

async function buildRepos(allRepos) {
  return allRepos
    .filter((r) => !r.archived)
    .map((r) => ({
      name: r.name,
      description: r.description || "",
      url: r.html_url,
      topics: r.topics || [],
      archived: r.archived,
    }))
    .sort(sortByName);
}

async function buildSignals(allRepos) {
  const adrs = [];
  for (const s of ADR_SOURCES) {
    try {
      const paths = await tree(s.repo);
      for (const p of paths) {
        if (p.startsWith(s.prefix) && /ADR-\d+.*\.md$/.test(p)) {
          adrs.push(`${s.repo}/${p}`);
        }
      }
    } catch (e) {
      report(`adr scan ${s.repo}`, e);
    }
  }
  return {
    adrs: adrs.sort(),
    demoRepos: allRepos
      .filter((r) => /^displayxr-demo-/.test(r.name) && !r.archived)
      .map((r) => r.name)
      .sort(),
    repos: allRepos.filter((r) => !r.archived).map((r) => r.name).sort(),
  };
}

// ── news candidates ───────────────────────────────────────────────────────────
// The MECHANICAL half of the news pipeline: detect that something happened.
// It deliberately makes no editorial call — it never decides what is news, and
// it never writes lib/data/news.ts (that file is authored). It writes a
// candidate list; the /sync-website skill in the displayxr-runtime hub reads
// it, drops anything already recorded in editorial-baseline.json's
// reviewedNewsCandidates, and PRs the survivors it judges news-worthy.
//
// Deterministic by construction: last N releases per repo, no date arithmetic,
// so an unchanged org produces an unchanged file.
const NEWS_RELEASES_PER_REPO = 4;
const NEWS_MAX_LINES = 8;

// Sections that describe new capability. "Fixes", "Docs", "Chore", "Other" are
// deliberately not read — a release whose notes are only those is mechanical.
const FEATURE_HEADINGS = /^#{1,4}\s*(highlights?|features?|what'?s new|added)\b/i;
const ANY_HEADING = /^#{1,4}\s+/;

// Lines that are housekeeping even when they appear under a feature heading.
const MECHANICAL_LINE =
  /^(chore|ci|build|deps?|docs?|test|refactor|style|revert)\b|^(bump|release marker|version bump)\b|versions?\.json|^merge (pull request|branch)\b/i;

function extractFeatureLines(body) {
  const lines = (body || "").split(/\r?\n/);
  const out = [];
  let inFeatureSection = false;

  for (const line of lines) {
    if (ANY_HEADING.test(line)) {
      inFeatureSection = FEATURE_HEADINGS.test(line);
      continue;
    }
    if (!inFeatureSection) continue;
    // Tables, code fences, quotes and raw HTML carry no headline.
    if (/^\s*(\||```|>|<)/.test(line)) continue;

    const text = line
      .replace(/^\s*[-*]\s+/, "") // bullet marker
      .replace(/^\b[0-9a-f]{7,40}\b\s+/, "") // leading commit sha
      .replace(/\s*—?\s*\b[0-9a-f]{7,40}\b\s*$/, "") // trailing commit sha
      .trim();
    if (!text || text.length < 12) continue;
    if (MECHANICAL_LINE.test(text)) continue;

    out.push(text.length > 240 ? text.slice(0, 237) + "…" : text);
    if (out.length >= NEWS_MAX_LINES) break;
  }
  return out;
}

async function buildNewsCandidates(allRepos) {
  const repos = allRepos.filter((r) => !r.archived).map((r) => r.name).sort();
  const candidates = [];

  for (const repo of repos) {
    let releases;
    try {
      releases = await api(
        `/repos/${ORG}/${repo}/releases?per_page=${NEWS_RELEASES_PER_REPO}`,
      );
    } catch (e) {
      report(`news scan ${repo}`, e);
      continue;
    }

    for (const r of releases) {
      if (r.draft) continue;
      const featureLines = extractFeatureLines(r.body);
      candidates.push({
        // Stable across runs — the skill dedupes on this.
        id: `${repo}@${r.tag_name}`,
        repo,
        tag: r.tag_name,
        title: r.name || r.tag_name,
        date: (r.published_at || "").slice(0, 10),
        url: r.html_url,
        prerelease: !!r.prerelease,
        featureLines,
        // Advisory only. True == "notes describe no new capability", which is
        // the common case (a patch release). The skill still gets the final say.
        looksMechanical: featureLines.length === 0,
      });
    }
  }

  return candidates.sort(
    (a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id),
  );
}

// ── main ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log("Syncing from DisplayXR org…");

  // Fresh stage; public/ is not touched until every adapter has answered.
  rmSync(STAGE, { recursive: true, force: true });

  // Without versions.json every component would show its newest release
  // instead of the pinned, tested-together set, so there is no `{}` fallback:
  // an unreadable file aborts the run (main().catch).
  const versions = await rawJson("displayxr-runtime", "versions.json");
  const allRepos = await apiAllPages(`/orgs/${ORG}/repos?type=public`);
  const demoRepos = allRepos
    .filter((r) => /^displayxr-demo-/.test(r.name) && !r.archived)
    .map((r) => r.name)
    .sort();
  console.log(`  discovered ${demoRepos.length} demo repos: ${demoRepos.join(", ")}`);

  const [components, demos, engines, extensions, repos, signals, newsCandidates, play, downloads] =
    await Promise.all([
      buildComponents(versions),
      buildDemos(demoRepos),
      buildEngines(),
      buildExtensions(),
      buildRepos(allRepos),
      buildSignals(allRepos),
      buildNewsCandidates(allRepos),
      buildPlay(),
      buildDownloads(versions),
    ]);

  if (failures.length) {
    rmSync(STAGE, { recursive: true, force: true });
    console.error(
      `\n${failures.length} source(s) did not answer — nothing written; the previous generated data stays live.`,
    );
    process.exit(1);
  }

  // Sanity floor: demo repos normally disappear one at a time (a rename or an
  // archive). Losing several in one run is more likely a bad run than news.
  const prevDemos = readPrevious("demos.json");
  if (Array.isArray(prevDemos) && process.env.SYNC_ALLOW_SHRINK !== "1") {
    const now = new Set(demos.map((d) => d.repo));
    const dropped = prevDemos.map((d) => d.repo).filter((r) => !now.has(r));
    if (dropped.length > MAX_DEMO_DROP) {
      rmSync(STAGE, { recursive: true, force: true });
      console.error(
        `\nRefusing to drop ${dropped.length} demos in one run (${dropped.join(", ")}). ` +
          "Run the workflow manually (it sets SYNC_ALLOW_SHRINK=1) if this is intended.",
      );
      process.exit(1);
    }
  }

  // Swap the staged assets in. The old trees are replaced wholesale, so
  // removed icons still don't linger.
  for (const d of ASSET_DIRS) {
    rmSync(join(PUB, d), { recursive: true, force: true });
    if (existsSync(join(STAGE, d))) renameSync(join(STAGE, d), join(PUB, d));
  }
  rmSync(STAGE, { recursive: true, force: true });

  writeGen("components.json", components);
  writeGen("demos.json", demos);
  writeGen("engines.json", engines);
  writeGen("extensions.json", extensions);
  writeGen("repos.json", repos);
  writeGen("news-candidates.json", newsCandidates);
  writeGen("play.json", play);
  writeGen("downloads.json", downloads);
  writeGen("_meta.json", { signals });

  const unreviewed = newsCandidates.filter((c) => !c.looksMechanical).length;
  console.log(
    `\nDone. ${components.length} components · ${demos.length} demos · ${engines.length} engines · ${extensions.length} extensions · ${repos.length} repos · ${newsCandidates.length} news candidates (${unreviewed} with feature notes)`,
  );
  if (warnings.length) console.log(`${warnings.length} warning(s) — see above.`);
}

function readPrevious(name) {
  try {
    return JSON.parse(readFileSync(join(GEN, name), "utf8"));
  } catch {
    return null; // first run, or unreadable: no floor to enforce
  }
}

main().catch((e) => {
  rmSync(STAGE, { recursive: true, force: true });
  console.error("FATAL:", e);
  process.exit(1);
});
