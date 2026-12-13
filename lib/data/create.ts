// Authored content for /create, "Make 3D by asking": the front door for
// people who want to MAKE 3D with an AI assistant (David, 2026-12-07). /browser
// stays the page for people who VIEW 3D; /developers#ai-assistants keeps the
// setup details for developers.
//
// Guardrails (KBXR marketing + dxr-web-connectors, 2026-12-07):
// - Speak to the parent. Never invite children to sign up for anything, and
//   never name the child in the clip (not in copy, file names or alt text).
// - The limit goes next to the claim: 3D needs a spatial display with the
//   DisplayXR Browser; everywhere else the page is 2D.
// - A run takes "a few minutes", never "instantly".
// - A brand-new character (like Rex) needs a separate 3D-generator account with
//   paid credits. Starter prompts must work without one, and each was run
//   through the connector's checker before it was printed here.
// - The checker's pass is a simulated 3D browser, not a real display.
// - Unverified facts stay out, or in [brackets] for David to confirm. The ChatGPT
//   plan and Sites facts in the FAQ were checked on OpenAI's pages 2026-12-07.
// - No performance numbers, no "verified", no Leia branding.
import { APPS } from "@/lib/data/apps";
import { WEB_SAMPLES_URL, GALLERY_URL } from "@/lib/constants";

// Directory listings (checked by dxr-web-connectors, 2026-12-07). Link them; don't
// print a Settings click-path, and don't screenshot the ChatGPT listing until it
// reads "By DisplayXR" (connector 0.1.3).
export const CHATGPT_CONNECTOR_URL =
  "https://chatgpt.com/plugins/plugin_asdk_app_6afea716345881919f6fe6568cfc4d8e";
export const CLAUDE_CONNECTOR_URL = "https://claude.ai/directory/connectors/displayxr-inline-3d";

const sample = (p: string) => `${WEB_SAMPLES_URL}samples/${p}/`;

export type CreateFeature = { title: string; text: string; href: string; isNew?: boolean };

// SDK_MODULES (lib/data/web.ts) in plain words. isNew follows its preview flag.
export const CREATE_FEATURES: CreateFeature[] = [
  {
    title: "3D models",
    text: "A character, a toy or a product you can turn around. Free models from public libraries work; a brand-new character needs a 3D-generator account of your own.",
    href: sample("model"),
    isNew: true,
  },
  {
    title: "Worlds built in code",
    text: "The solar system, an aquarium, a castle: your assistant builds the scene from shapes, and you look into it.",
    href: sample("camera-rig"),
  },
  {
    title: "3D photos",
    text: "Stereo photos, from a phone that takes spatial photos or a 3D camera, show in depth. An ordinary photo stays flat.",
    href: GALLERY_URL,
  },
  {
    title: "3D movies",
    text: "Side-by-side and top-bottom 3D video plays in 3D, with ordinary play controls. Streaming services won't play.",
    href: sample("player"),
    isNew: true,
  },
  {
    title: "Captured places",
    text: "A real place or object, captured as a Gaussian splat, shown as a 3D picture you can look around.",
    href: sample("splat"),
    isNew: true,
  },
  {
    title: "Video calls in 3D",
    text: "Up to four people. Someone with a stereo camera appears in depth; everyone else joins in 2D.",
    href: sample("call-embed"),
    isNew: true,
  },
];

// Each was run through the connector (scaffold_page + check_files, checker
// 0.1.12, SDK 1.65.1) on 2026-12-07 with no 3D-generator account, and reached a
// clean PASS: solar system in round 1; fish in round 2 (round 1 warned that the
// sea floor clipped at the bottom edge for a close, low viewer, and the
// assistant raised it); astronaut in round 1 with Quaternius's "Astronaut"
// (poly.pizza/m/3hC2i0CTuO, CC0 1.0). "CC0" stays in that prompt on purpose:
// without it a search lists CC-BY astronauts first. Not printed: a space helmet
// (Khronos Damaged Helmet, partly CC BY-NC) and a block castle (viewer-sweep
// warning that did not clear). Re-run before changing any wording.
export const STARTER_PROMPTS: string[] = [
  "Make me a 3D web page of the solar system, with the planets going around the sun.",
  "Make a 3D page of an underwater scene with fish that swim out of the screen toward me.",
  "Make a 3D page with an astronaut I can spin with my mouse. Use a free CC0 model.",
];

export type MadeCard = {
  id: string;
  name: string;
  text: string;
  /** What it shows, in the words of the feature list above. */
  shows: string;
  url: string;
  image?: string;
  gradient?: string;
  madeByAsking?: boolean;
};

// One gallery for the site: web-SDK cards come from APPS (lib/data/apps.ts), so
// /apps and /create can't drift. Only the "shows" line is authored here.
const SHOWS: Record<string, string> = {
  gallery: "3D photos",
  conquer: "A world built in code, played with friends",
  ride: "A world built in code, and 3D maps",
  physics: "Worlds built in code",
  chat: "Video calls in 3D",
};

const fromApps: MadeCard[] = Object.keys(SHOWS).flatMap((id) => {
  const a = APPS.find((x) => x.id === id);
  if (!a) throw new Error(`create.ts: no APPS entry "${id}" in lib/data/apps.ts`);
  return [{ id, name: a.name, text: a.tagline, shows: SHOWS[id], url: a.page ?? a.url, image: a.image, gradient: a.gradient }];
});

export const MADE: MadeCard[] = [
  {
    // A copy of the page from the clip, hosted here: the original's address
    // carries a personal handle and is not linked. The dinosaur is our own
    // generated model (provenance: KBXR social/planner/shoots/2612-first-reaction/page/ASSETS.md).
    id: "hello-rex",
    name: "Hello, Rex!",
    text: "A friendly dinosaur in a sunny valley who waves at you. Made by asking ChatGPT with the DisplayXR connector; Rex himself came from a 3D generator.",
    shows: "A 3D model in a world built in code",
    url: "/create/hello-rex/index.html",
    image: "/art/create/hello-rex-card.webp",
    madeByAsking: true,
  },
  {
    // A copy of the page, hosted here (the original's address carries a
    // personal handle). Checked on a spatial display by David, 2026-12-12.
    // The scene is drawn in code (ocean.js); the video files are only the
    // fallback for browsers without WebGL 2.
    id: "pelagia",
    name: "Pelagia",
    text: "Glowing jellyfish drifting in a deep ocean. Drag to turn the scene, tap a jellyfish to send a pulse of light. Made by asking ChatGPT with the DisplayXR connector.",
    shows: "A world built in code, with touch and sound",
    url: "/create/pelagia/index.html",
    image: "/art/create/pelagia-card.webp",
    madeByAsking: true,
  },
  ...fromApps,
];

export const CREATE_FAQ: { q: string; a: string }[] = [
  {
    q: "Do I need a 3D display?",
    a: "To see depth, yes: a spatial display with the DisplayXR Browser. The page itself works in any browser, in 2D, so you can make it on any computer and share it with anyone.",
  },
  {
    q: "Do we need to know how to code?",
    a: "No. The assistant writes the page and checks it with the DisplayXR tools. To change something, ask again in your own words.",
  },
  {
    q: "How long does it take?",
    a: "A few minutes for a page, sometimes longer while the assistant checks its work and fixes what the checker finds.",
  },
  {
    q: "Is it free?",
    // ChatGPT facts checked on OpenAI's own pages by dxr-web-connectors, 2026-12-07:
    // help.openai.com/en/articles/20001256 (directory on all plans), chatgpt.com/features/plugins
    // (some plugins need a paid plan; Enterprise/Edu off until an admin enables). Region: the
    // launch post's country exclusions are not confirmed current, so name no countries.
    a: "The DisplayXR connector is free and needs no sign-in. ChatGPT's plugin directory is open on every ChatGPT plan; work and school accounts may need an admin to turn plugins on, and availability can vary by region. Your assistant's own plan and limits apply.",
  },
  {
    q: "Where does my page live?",
    // Sites: help.openai.com/en/articles/20001339 ("not available on Free or Go"; Edu not
    // confirmed, so not named) and learn.chatgpt.com/docs/sites/usage-and-cost (free until
    // 2027-02-01, then charges planned above a monthly allowance). Re-check after that date.
    // Claude publishing for non-developers is untested, so it is not claimed.
    a: "On ChatGPT Plus, Pro, Business or Enterprise, your assistant can publish it for you with ChatGPT Sites, at a public link. Sites hosting is free until February 1, 2027; after that OpenAI plans to charge above a monthly allowance. Otherwise, host the files like any web page. A published page is public: anyone with the link can open it.",
  },
  {
    q: "The checker passed. Will it look right on my display?",
    a: "The checker tests the page in a simulated 3D browser, not on a real display. Open it on your spatial display to be sure.",
  },
  {
    q: "Can we make our own character, like Rex?",
    a: "Rex came from a 3D generator, which needs its own account with paid credits. Without one, the assistant uses free ready-made models or builds shapes in code, and that is what the prompts above do.",
  },
];
