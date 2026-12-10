import { Accordion } from "@/components/ui/Accordion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import type { HomeContent } from "@/lib/home-content-shared";
import { DEFAULT_HOME_CONTENT } from "@/lib/home-content-shared";

/** Server component — only Accordion / Reveal hydrate as client islands. */
export function FAQ({
  content = DEFAULT_HOME_CONTENT.faq,
}: {
  content?: HomeContent["faq"];
}) {
  return (
    <section className="bg-ivory py-12 md:py-20">
      <div className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={content.eyebrow}
          title={content.title}
          description={content.description}
        />
        <Reveal delay={80}>
          <Accordion items={content.items} />
        </Reveal>
      </div>
    </section>
  );
}
