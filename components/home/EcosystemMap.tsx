import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { AnimateIn } from "@/components/ui/AnimateIn";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { ecosystemRepos } from "@/lib/data/ecosystem";
import { GALLERY_URL } from "@/lib/constants";

const categoryLabels: Record<string, string> = {
  core: "Core",
  engines: "Engine Plugins",
  tools: "Libraries",
  demos: "Demo Applications",
  apps: "Workspace Controllers",
};

const categoryOrder = ["core", "engines", "tools", "demos", "apps"];

export function EcosystemMap() {
  const grouped = categoryOrder.map((cat) => ({
    category: cat,
    label: categoryLabels[cat],
    repos: ecosystemRepos.filter((r) => r.category === cat),
  }));

  return (
    <section className="mx-auto max-w-[1200px] px-6 md:px-12 py-24">
      <div className="section-divider mb-24" />
      <AnimateIn>
        <h2 className="text-sm font-medium text-accent uppercase tracking-wider mb-4">
          The Ecosystem
        </h2>
        <h3 className="text-3xl md:text-4xl font-display tracking-tight text-text-primary mb-4 max-w-2xl">
          More than a runtime
        </h3>
        <p className="text-text-secondary leading-relaxed mb-12 max-w-2xl">
          DisplayXR is developing as a full ecosystem — runtime, extensions,
          engine plugins, projection math, demos, and reference workspace
          controllers.
        </p>
      </AnimateIn>

      <AnimateIn>
        <h4 className="text-xs font-medium text-text-secondary uppercase tracking-wider mb-4">
          See it running
        </h4>
        <p className="text-text-secondary leading-relaxed mb-4 max-w-2xl">
          The{" "}
          <a
            href={GALLERY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:text-accent-hover underline underline-offset-2"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/gallery.png" alt="" width={20} height={20} className="mr-1.5 inline-block h-5 w-5 rounded-md align-[-0.2em]" />
            DisplayXR Gallery
          </a>{" "}
          is a home for real stereo photography: captures from stereo
          cameras, phones that take spatial photos and dedicated 3D cameras,
          posted by stereo-photography enthusiasts. Pictures from cameras the
          Gallery can check carry a Verified capture badge. The same page
          weaves natively on a spatial display in the DisplayXR Browser and
          falls back to a parallax preview in any other browser, with no
          separate 3D build, so it also serves as the reference for how an
          inline-3D page should behave.
        </p>
        <p className="text-text-secondary leading-relaxed mb-12 max-w-2xl">
          Every photo carries per-eye depth, so a Depth view can turn any shot
          into its own depth map. On a 3D display that view stays dimensional
          rather than flattening into a picture of a depth map &mdash; which is
          the difference the format is for.
        </p>
      </AnimateIn>

      <div className="space-y-10">
        {grouped.map((group, gi) => (
          <AnimateIn key={group.category} delay={gi * 100}>
            <h4 className="text-xs font-medium text-text-secondary uppercase tracking-wider mb-4">
              {group.label}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {group.repos.map((repo) => (
                <Card key={repo.name} href={repo.url}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <h5 className="text-sm font-semibold text-text-primary font-mono">
                          {repo.name}
                        </h5>
                        {repo.status && <Badge status={repo.status} />}
                      </div>
                      <p className="text-sm text-text-secondary leading-relaxed">
                        {repo.description}
                      </p>
                    </div>
                    <GitHubIcon
                      size={16}
                      className="text-text-secondary shrink-0 mt-0.5"
                    />
                  </div>
                </Card>
              ))}
            </div>
          </AnimateIn>
        ))}
      </div>
    </section>
  );
}
