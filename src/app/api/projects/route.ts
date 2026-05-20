import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Dummy user ID for demonstration until Auth is fully integrated
const DUMMY_USER_ID = "661a5e7b8c3d2e1f0a9b8c7d"; // valid ObjectId format

async function ensureUser() {
  try {
    const user = await prisma.user.findFirst();
    if (user) return user.id;

    const newUser = await prisma.user.create({
      data: {
        id: DUMMY_USER_ID,
        name: "Demo User",
        email: "demo@example.com",
      },
    });
    return newUser.id;
  } catch (e) {
    console.error("Error ensuring user:", e);
    return DUMMY_USER_ID;
  }
}

export async function GET() {
  try {
    const userId = await ensureUser();
    const projects = await prisma.project.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { sheets: true, apiKeys: true },
        },
      },
    });

    return NextResponse.json(projects);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name } = await req.json();
    if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });

    const userId = await ensureUser();
    const project = await prisma.project.create({
      data: {
        name,
        userId,
      },
    });

    return NextResponse.json(project);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
