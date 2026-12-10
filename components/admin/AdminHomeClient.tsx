"use client";

import toast from "react-hot-toast";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { adminFetch } from "@/lib/admin-fetch";
import type {
  HomeContent,
  HomeFaqItem,
  HomeStepItem,
  HomeWhyItem,
} from "@/lib/home-content-shared";
import {
  AdminCard,
  AdminPageHeader,
  adminCancelButtonClass,
  adminInputClass,
  adminLabelClass,
  adminPageClass,
  adminPrimaryButtonClass,
  adminTextareaClass,
} from "@/components/admin/admin-ui";
import { AdminRichTextEditor } from "@/components/admin/AdminRichTextEditor";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className={adminLabelClass}>{label}</span>
      {children}
    </label>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <h2 className="mb-3 font-display text-lg font-semibold uppercase tracking-wide text-charcoal">
      {title}
    </h2>
  );
}

export function AdminHomeClient({ initial }: { initial: HomeContent }) {
  const [content, setContent] = useState<HomeContent>(initial);
  const [saving, setSaving] = useState(false);

  function patchHero(patch: Partial<HomeContent["hero"]>) {
    setContent((c) => ({ ...c, hero: { ...c.hero, ...patch } }));
  }
  function patchFeatured(patch: Partial<HomeContent["featured"]>) {
    setContent((c) => ({ ...c, featured: { ...c.featured, ...patch } }));
  }
  function patchWhyUs(patch: Partial<HomeContent["whyUs"]>) {
    setContent((c) => ({ ...c, whyUs: { ...c.whyUs, ...patch } }));
  }
  function patchSteps(patch: Partial<HomeContent["steps"]>) {
    setContent((c) => ({ ...c, steps: { ...c.steps, ...patch } }));
  }
  function patchFaq(patch: Partial<HomeContent["faq"]>) {
    setContent((c) => ({ ...c, faq: { ...c.faq, ...patch } }));
  }

  async function save() {
    setSaving(true);
    try {
      await adminFetch("/api/admin/home", {
        method: "PUT",
        body: JSON.stringify({ content }),
      });
      toast.success("Home page saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={adminPageClass}>
      <AdminPageHeader
        title="Home Page"
        description="Edit hero, featured section, why us, steps, FAQs, and SEO content shown on the public homepage."
        actions={
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className={adminPrimaryButtonClass}
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {saving ? "Saving…" : "Save changes"}
          </button>
        }
      />

      <div className="space-y-5">
        <AdminCard>
          <SectionTitle title="SEO / Meta" />
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Meta title">
              <input
                className={adminInputClass}
                value={content.metaTitle}
                onChange={(e) =>
                  setContent((c) => ({ ...c, metaTitle: e.target.value }))
                }
              />
            </Field>
            <Field label="Meta description">
              <textarea
                className={adminTextareaClass}
                rows={3}
                value={content.metaDescription}
                onChange={(e) =>
                  setContent((c) => ({ ...c, metaDescription: e.target.value }))
                }
              />
            </Field>
          </div>
        </AdminCard>

        <AdminCard>
          <SectionTitle title="Hero" />
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Eyebrow">
              <input
                className={adminInputClass}
                value={content.hero.eyebrow}
                onChange={(e) => patchHero({ eyebrow: e.target.value })}
              />
            </Field>
            <Field label="Title (before highlight)">
              <input
                className={adminInputClass}
                value={content.hero.titleBefore}
                onChange={(e) => patchHero({ titleBefore: e.target.value })}
              />
            </Field>
            <Field label="Title highlight">
              <input
                className={adminInputClass}
                value={content.hero.titleHighlight}
                onChange={(e) => patchHero({ titleHighlight: e.target.value })}
              />
            </Field>
            <Field label="Subtitle">
              <textarea
                className={adminTextareaClass}
                rows={3}
                value={content.hero.subtitle}
                onChange={(e) => patchHero({ subtitle: e.target.value })}
              />
            </Field>
            <Field label="Rating value">
              <input
                className={adminInputClass}
                value={content.hero.ratingValue}
                onChange={(e) => patchHero({ ratingValue: e.target.value })}
              />
            </Field>
            <Field label="Rating label">
              <input
                className={adminInputClass}
                value={content.hero.ratingLabel}
                onChange={(e) => patchHero({ ratingLabel: e.target.value })}
              />
            </Field>
            <Field label="Pilgrims value">
              <input
                className={adminInputClass}
                value={content.hero.pilgrimsValue}
                onChange={(e) => patchHero({ pilgrimsValue: e.target.value })}
              />
            </Field>
            <Field label="Pilgrims label">
              <input
                className={adminInputClass}
                value={content.hero.pilgrimsLabel}
                onChange={(e) => patchHero({ pilgrimsLabel: e.target.value })}
              />
            </Field>
            <Field label="Primary CTA label">
              <input
                className={adminInputClass}
                value={content.hero.primaryCtaLabel}
                onChange={(e) => patchHero({ primaryCtaLabel: e.target.value })}
              />
            </Field>
            <Field label="Primary CTA link">
              <input
                className={adminInputClass}
                value={content.hero.primaryCtaHref}
                onChange={(e) => patchHero({ primaryCtaHref: e.target.value })}
              />
            </Field>
            <Field label="Secondary CTA label">
              <input
                className={adminInputClass}
                value={content.hero.secondaryCtaLabel}
                onChange={(e) =>
                  patchHero({ secondaryCtaLabel: e.target.value })
                }
              />
            </Field>
            <Field label="Secondary CTA link">
              <input
                className={adminInputClass}
                value={content.hero.secondaryCtaHref}
                onChange={(e) =>
                  patchHero({ secondaryCtaHref: e.target.value })
                }
              />
            </Field>
            <Field label="Mobile image URL">
              <input
                className={adminInputClass}
                value={content.hero.imageMobile}
                onChange={(e) => patchHero({ imageMobile: e.target.value })}
              />
            </Field>
            <Field label="Desktop image URL">
              <input
                className={adminInputClass}
                value={content.hero.imageDesktop}
                onChange={(e) => patchHero({ imageDesktop: e.target.value })}
              />
            </Field>
          </div>
        </AdminCard>

        <AdminCard>
          <SectionTitle title="Featured packages heading" />
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Eyebrow">
              <input
                className={adminInputClass}
                value={content.featured.eyebrow}
                onChange={(e) => patchFeatured({ eyebrow: e.target.value })}
              />
            </Field>
            <Field label="Title">
              <input
                className={adminInputClass}
                value={content.featured.title}
                onChange={(e) => patchFeatured({ title: e.target.value })}
              />
            </Field>
            <div className="md:col-span-2">
              <Field label="Description">
                <textarea
                  className={adminTextareaClass}
                  rows={2}
                  value={content.featured.description}
                  onChange={(e) =>
                    patchFeatured({ description: e.target.value })
                  }
                />
              </Field>
            </div>
          </div>
        </AdminCard>

        <AdminCard>
          <SectionTitle title="Why us" />
          <div className="mb-4 grid gap-3 md:grid-cols-2">
            <Field label="Eyebrow">
              <input
                className={adminInputClass}
                value={content.whyUs.eyebrow}
                onChange={(e) => patchWhyUs({ eyebrow: e.target.value })}
              />
            </Field>
            <Field label="Title">
              <input
                className={adminInputClass}
                value={content.whyUs.title}
                onChange={(e) => patchWhyUs({ title: e.target.value })}
              />
            </Field>
            <div className="md:col-span-2">
              <Field label="Description">
                <textarea
                  className={adminTextareaClass}
                  rows={2}
                  value={content.whyUs.description}
                  onChange={(e) => patchWhyUs({ description: e.target.value })}
                />
              </Field>
            </div>
          </div>
          <div className="space-y-3">
            {content.whyUs.items.map((item, index) => (
              <div
                key={index}
                className="rounded-xl border border-border bg-white p-3"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Card {index + 1}
                  </p>
                  <button
                    type="button"
                    className={adminCancelButtonClass}
                    onClick={() =>
                      patchWhyUs({
                        items: content.whyUs.items.filter((_, i) => i !== index),
                      })
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
                <div className="grid gap-2 md:grid-cols-2">
                  <Field label="Icon">
                    <select
                      className={adminInputClass}
                      value={item.icon}
                      onChange={(e) => {
                        const items = [...content.whyUs.items];
                        items[index] = {
                          ...item,
                          icon: e.target.value as HomeWhyItem["icon"],
                        };
                        patchWhyUs({ items });
                      }}
                    >
                      <option value="building">Building</option>
                      <option value="shield">Shield</option>
                      <option value="credit">Credit card</option>
                      <option value="headset">Headset</option>
                    </select>
                  </Field>
                  <Field label="Title">
                    <input
                      className={adminInputClass}
                      value={item.title}
                      onChange={(e) => {
                        const items = [...content.whyUs.items];
                        items[index] = { ...item, title: e.target.value };
                        patchWhyUs({ items });
                      }}
                    />
                  </Field>
                  <div className="md:col-span-2">
                    <Field label="Text">
                      <textarea
                        className={adminTextareaClass}
                        rows={2}
                        value={item.text}
                        onChange={(e) => {
                          const items = [...content.whyUs.items];
                          items[index] = { ...item, text: e.target.value };
                          patchWhyUs({ items });
                        }}
                      />
                    </Field>
                  </div>
                </div>
              </div>
            ))}
            <button
              type="button"
              className={adminCancelButtonClass}
              onClick={() =>
                patchWhyUs({
                  items: [
                    ...content.whyUs.items,
                    {
                      icon: "building",
                      title: "New point",
                      text: "Describe this benefit.",
                    },
                  ],
                })
              }
            >
              <Plus className="h-3.5 w-3.5" />
              Add card
            </button>
          </div>
        </AdminCard>

        <AdminCard>
          <SectionTitle title="Steps" />
          <div className="mb-4 grid gap-3 md:grid-cols-2">
            <Field label="Eyebrow">
              <input
                className={adminInputClass}
                value={content.steps.eyebrow}
                onChange={(e) => patchSteps({ eyebrow: e.target.value })}
              />
            </Field>
            <Field label="Title">
              <input
                className={adminInputClass}
                value={content.steps.title}
                onChange={(e) => patchSteps({ title: e.target.value })}
              />
            </Field>
            <div className="md:col-span-2">
              <Field label="Description">
                <textarea
                  className={adminTextareaClass}
                  rows={2}
                  value={content.steps.description}
                  onChange={(e) => patchSteps({ description: e.target.value })}
                />
              </Field>
            </div>
          </div>
          <div className="space-y-3">
            {content.steps.items.map((item, index) => (
              <div
                key={index}
                className="rounded-xl border border-border bg-white p-3"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Step {item.num || index + 1}
                  </p>
                  <button
                    type="button"
                    className={adminCancelButtonClass}
                    onClick={() =>
                      patchSteps({
                        items: content.steps.items.filter((_, i) => i !== index),
                      })
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
                <div className="grid gap-2 md:grid-cols-2">
                  <Field label="Number">
                    <input
                      className={adminInputClass}
                      value={item.num}
                      onChange={(e) => {
                        const items = [...content.steps.items];
                        items[index] = { ...item, num: e.target.value };
                        patchSteps({ items });
                      }}
                    />
                  </Field>
                  <Field label="Icon">
                    <select
                      className={adminInputClass}
                      value={item.icon}
                      onChange={(e) => {
                        const items = [...content.steps.items];
                        items[index] = {
                          ...item,
                          icon: e.target.value as HomeStepItem["icon"],
                        };
                        patchSteps({ items });
                      }}
                    >
                      <option value="clipboard">Clipboard</option>
                      <option value="file">File</option>
                      <option value="car">Car</option>
                      <option value="landmark">Landmark</option>
                    </select>
                  </Field>
                  <Field label="Title">
                    <input
                      className={adminInputClass}
                      value={item.title}
                      onChange={(e) => {
                        const items = [...content.steps.items];
                        items[index] = { ...item, title: e.target.value };
                        patchSteps({ items });
                      }}
                    />
                  </Field>
                  <Field label="Badge">
                    <input
                      className={adminInputClass}
                      value={item.badge}
                      onChange={(e) => {
                        const items = [...content.steps.items];
                        items[index] = { ...item, badge: e.target.value };
                        patchSteps({ items });
                      }}
                    />
                  </Field>
                  <div className="md:col-span-2">
                    <Field label="Text">
                      <textarea
                        className={adminTextareaClass}
                        rows={2}
                        value={item.text}
                        onChange={(e) => {
                          const items = [...content.steps.items];
                          items[index] = { ...item, text: e.target.value };
                          patchSteps({ items });
                        }}
                      />
                    </Field>
                  </div>
                  <label className="flex items-center gap-2 text-sm text-ink">
                    <input
                      type="checkbox"
                      checked={Boolean(item.highlighted)}
                      onChange={(e) => {
                        const items = [...content.steps.items];
                        items[index] = {
                          ...item,
                          highlighted: e.target.checked,
                        };
                        patchSteps({ items });
                      }}
                    />
                    Highlighted card
                  </label>
                </div>
              </div>
            ))}
            <button
              type="button"
              className={adminCancelButtonClass}
              onClick={() =>
                patchSteps({
                  items: [
                    ...content.steps.items,
                    {
                      num: String(content.steps.items.length + 1).padStart(2, "0"),
                      title: "New step",
                      text: "Describe this step.",
                      badge: "Badge",
                      icon: "clipboard",
                    } satisfies HomeStepItem,
                  ],
                })
              }
            >
              <Plus className="h-3.5 w-3.5" />
              Add step
            </button>
          </div>
        </AdminCard>

        <AdminCard>
          <SectionTitle title="FAQs" />
          <div className="mb-4 grid gap-3 md:grid-cols-2">
            <Field label="Eyebrow">
              <input
                className={adminInputClass}
                value={content.faq.eyebrow}
                onChange={(e) => patchFaq({ eyebrow: e.target.value })}
              />
            </Field>
            <Field label="Title">
              <input
                className={adminInputClass}
                value={content.faq.title}
                onChange={(e) => patchFaq({ title: e.target.value })}
              />
            </Field>
            <div className="md:col-span-2">
              <Field label="Description">
                <textarea
                  className={adminTextareaClass}
                  rows={2}
                  value={content.faq.description}
                  onChange={(e) => patchFaq({ description: e.target.value })}
                />
              </Field>
            </div>
          </div>
          <div className="space-y-3">
            {content.faq.items.map((item, index) => (
              <div
                key={index}
                className="rounded-xl border border-border bg-white p-3"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    FAQ {index + 1}
                  </p>
                  <button
                    type="button"
                    className={adminCancelButtonClass}
                    onClick={() =>
                      patchFaq({
                        items: content.faq.items.filter((_, i) => i !== index),
                      })
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
                <div className="grid gap-2">
                  <Field label="Question">
                    <input
                      className={adminInputClass}
                      value={item.question}
                      onChange={(e) => {
                        const items = [...content.faq.items];
                        items[index] = { ...item, question: e.target.value };
                        patchFaq({ items });
                      }}
                    />
                  </Field>
                  <Field label="Answer">
                    <textarea
                      className={adminTextareaClass}
                      rows={3}
                      value={item.answer}
                      onChange={(e) => {
                        const items = [...content.faq.items];
                        items[index] = { ...item, answer: e.target.value };
                        patchFaq({ items });
                      }}
                    />
                  </Field>
                </div>
              </div>
            ))}
            <button
              type="button"
              className={adminCancelButtonClass}
              onClick={() =>
                patchFaq({
                  items: [
                    ...content.faq.items,
                    {
                      question: "New question?",
                      answer: "Answer goes here.",
                    } satisfies HomeFaqItem,
                  ],
                })
              }
            >
              <Plus className="h-3.5 w-3.5" />
              Add FAQ
            </button>
          </div>
        </AdminCard>

        <AdminCard>
          <SectionTitle title="SEO content block" />
          <AdminRichTextEditor
            value={content.seoHtml}
            onChange={(seoHtml) => setContent((c) => ({ ...c, seoHtml }))}
          />
        </AdminCard>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className={adminPrimaryButtonClass}
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
