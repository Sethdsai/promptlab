import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

// ─── Validation Schemas ────────────────────────────────────────────────────────

const CreateSessionSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  provider: z.string().min(1).max(100),
  model: z.string().min(1).max(200),
  message: z
    .object({
      role: z.enum(["user", "assistant", "system"]),
      content: z.string().min(1),
      tokens: z.number().int().min(0).optional(),
      latency: z.number().int().min(0).optional(),
    })
    .optional(),
});

// ─── GET: List sessions with pagination & search ───────────────────────────────

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 20));
    const search = searchParams.get("search")?.trim() || "";

    const where = search
      ? {
          OR: [
            { title: { contains: search } },
            { provider: { contains: search } },
            { model: { contains: search } },
          ],
        }
      : {};

    const [sessions, total] = await Promise.all([
      prisma.session.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          title: true,
          provider: true,
          model: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: { messages: true },
          },
        },
      }),
      prisma.session.count({ where }),
    ]);

    return NextResponse.json({
      sessions,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("[GET /api/sessions]", error);
    return NextResponse.json(
      { error: "Failed to fetch sessions" },
      { status: 500 }
    );
  }
}

// ─── POST: Create a new session ────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = CreateSessionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { title, provider, model, message } = parsed.data;

    const session = await prisma.session.create({
      data: {
        title: title || "New Session",
        provider,
        model,
        messages: message
          ? {
              create: {
                role: message.role,
                content: message.content,
                tokens: message.tokens ?? 0,
                latency: message.latency ?? 0,
              },
            }
          : undefined,
      },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
        _count: {
          select: { messages: true },
        },
      },
    });

    return NextResponse.json({ session }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/sessions]", error);
    return NextResponse.json(
      { error: "Failed to create session" },
      { status: 500 }
    );
  }
}

// ─── DELETE: Delete a session by ID (cascades to messages) ─────────────────────

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Missing session ID" },
        { status: 400 }
      );
    }

    // Verify session exists
    const existing = await prisma.session.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Session not found" },
        { status: 404 }
      );
    }

    await prisma.session.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, deletedId: id });
  } catch (error) {
    console.error("[DELETE /api/sessions]", error);
    return NextResponse.json(
      { error: "Failed to delete session" },
      { status: 500 }
    );
  }
}
