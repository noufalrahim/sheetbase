import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// Helper to get or create a default project for the user
async function getOrCreateProject(userId: string) {
  let project = await prisma.project.findFirst({
    where: { userId },
  });

  if (!project) {
    project = await prisma.project.create({
      data: {
        name: "My First Project",
        description: "Default workspace database project",
        userId,
      },
    });
  }

  // Ensure a default API key exists
  const hasKey = await prisma.apiKey.findFirst({
    where: { projectId: project.id },
  });

  if (!hasKey) {
    await prisma.apiKey.create({
      data: {
        name: "Default Live Key",
        key: "sb_live_default_key",
        projectId: project.id,
      },
    });
  }

  return project;
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const project = await getOrCreateProject(session.user.id);
    const sheets = await prisma.sheet.findMany({
      where: { projectId: project.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ sheets, projectId: project.id });
  } catch (error: any) {
    console.error("Failed to fetch sheets:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, spreadsheetId, sheetName } = await request.json();

    if (!name || !spreadsheetId || !sheetName) {
      return NextResponse.json(
        { error: "name, spreadsheetId, and sheetName are required" },
        { status: 400 }
      );
    }

    const project = await getOrCreateProject(session.user.id);

    // Clean sheet/table name: lowercase, strip spaces/special characters
    const cleanName = name.toLowerCase().replace(/[^a-z0-9_]/g, "_");

    // Check if the sheet with the same name already exists in the project
    const existing = await prisma.sheet.findUnique({
      where: {
        projectId_name: {
          projectId: project.id,
          name: cleanName,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: `A sheet with name '${cleanName}' already exists` },
        { status: 400 }
      );
    }

    const sheet = await prisma.sheet.create({
      data: {
        name: cleanName,
        spreadsheetId,
        sheetName,
        projectId: project.id,
      },
    });

    return NextResponse.json(sheet);
  } catch (error: any) {
    console.error("Failed to create sheet:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Sheet ID is required" }, { status: 400 });
    }

    await prisma.sheet.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Failed to delete sheet:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
