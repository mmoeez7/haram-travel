import { privacySections, type PrivacySection } from "@/lib/privacy";

/** Renders plain text with optional **bold** markers (API-friendly). */
function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-charcoal">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

function PolicyHeading({ index, title }: { index: number; title: string }) {
  return (
    <div className="flex items-start gap-2 sm:gap-3">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-l from-gold to-gold-dark text-[11px] font-bold text-charcoal sm:h-7 sm:w-7 sm:text-sm">
        {index}
      </span>
      <h2 className="min-w-0 flex-1 break-words font-display text-[15px] font-bold uppercase leading-snug tracking-normal text-charcoal sm:text-lg sm:tracking-wide md:text-xl">
        {title}
      </h2>
    </div>
  );
}

function CalloutBox({ title, body }: { title: string; body: string }) {
  return (
    <div className="mt-3.5 rounded-xl border-l-4 border-gold bg-[#faf6ef] px-3 py-3 sm:mt-5 sm:px-4 sm:py-3.5 md:px-5 md:py-4">
      <p className="text-[11px] font-semibold text-gold-dark sm:text-sm">{title}</p>
      <p className="mt-1.5 text-[13px] leading-relaxed text-[#4a4a4a] sm:mt-2 sm:text-sm md:text-[15px]">
        <RichText text={body} />
      </p>
    </div>
  );
}

function SectionBlock({ section, index }: { section: PrivacySection; index: number }) {
  return (
    <section
      id={section.id}
      className="scroll-mt-28 border-b border-border pb-6 last:border-b-0 last:pb-0 sm:pb-10"
    >
      <PolicyHeading index={index} title={section.title} />

      <div className="mt-2.5 space-y-3 pl-0 sm:mt-4 sm:space-y-4 md:pl-10">
        {section.paragraphs.map((paragraph) => (
          <p
            key={paragraph.slice(0, 48)}
            className="text-[13px] leading-relaxed text-[#4a4a4a] sm:text-sm md:text-[15px]"
          >
            <RichText text={paragraph} />
          </p>
        ))}

        {section.bullets?.length ? (
          <ul className="list-disc space-y-2 pl-4 text-[13px] leading-relaxed text-[#4a4a4a] sm:space-y-2.5 sm:pl-5 sm:text-sm md:text-[15px]">
            {section.bullets.map((bullet) => (
              <li key={`${bullet.label ?? ""}${bullet.text.slice(0, 32)}`} className="break-words">
                {bullet.label ? <strong className="text-charcoal">{bullet.label}: </strong> : null}
                <RichText text={bullet.text} />
              </li>
            ))}
          </ul>
        ) : null}

        {section.closingParagraphs?.map((paragraph) => (
          <p
            key={paragraph.slice(0, 48)}
            className="text-[13px] leading-relaxed text-[#4a4a4a] sm:text-sm md:text-[15px]"
          >
            <RichText text={paragraph} />
          </p>
        ))}

        {section.callout ? (
          <CalloutBox title={section.callout.title} body={section.callout.body} />
        ) : null}

        {section.contactBox ? (
          <div className="mt-3.5 rounded-xl border-l-4 border-gold bg-[#faf6ef] px-3 py-3 sm:mt-5 sm:px-4 sm:py-3.5 md:px-5 md:py-5">
            <p className="text-[11px] font-semibold text-gold-dark sm:text-sm">
              {section.contactBox.title}
            </p>
            <ul className="mt-2.5 space-y-2 text-[13px] text-[#4a4a4a] sm:mt-3 sm:space-y-2.5 sm:text-sm md:text-[15px]">
              {section.contactBox.items.map((item) => (
                <li key={item.label} className="flex flex-col gap-0.5 break-words sm:flex-row sm:flex-wrap sm:gap-x-2">
                  <span className="shrink-0 font-semibold text-gold-dark">{item.label}:</span>
                  <span className="min-w-0 break-words">{item.value}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function PrivacyContent() {
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-border bg-white p-3.5 sm:rounded-2xl sm:p-6 md:p-8">
      <div className="space-y-7 sm:space-y-10">
        {privacySections.map((section, index) => (
          <SectionBlock key={section.id} section={section} index={index + 1} />
        ))}
      </div>
    </div>
  );
}

export { privacySections };
