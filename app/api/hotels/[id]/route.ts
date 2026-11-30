import { NextResponse } from "next/server";
import { z } from "zod";
import { getPublishedHotelById } from "@/lib/hotels";

type Params = { params: Promise<{ id: string }> };

const idSchema = z.string().min(1).max(64);

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid hotel id" }, { status: 400 });
  }

  const hotel = await getPublishedHotelById(parsed.data);
  if (!hotel) {
    return NextResponse.json({ error: "Hotel not found" }, { status: 404 });
  }
  return NextResponse.json({ hotel });
}
