import { NextResponse } from "next/server";
import { z } from "zod";
import { getTestimonialsPage } from "@/lib/testimonials";
import { TESTIMONIALS_PAGE_SIZE } from "@/lib/testimonial-types";

const querySchema = z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(20).default(TESTIMONIALS_PAGE_SIZE),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse({
    offset: searchParams.get("offset") ?? undefined,
    limit: searchParams.get("limit") ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query" }, { status: 400 });
  }

  const page = await getTestimonialsPage(parsed.data);
  return NextResponse.json(page);
}
