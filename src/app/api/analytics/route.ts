import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { google } from "googleapis";
import { getGoogleAuthClient } from "@/lib/google-auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get the project of the user
    const project = await prisma.project.findFirst({
      where: { userId: session.user.id },
      include: {
        sheets: true,
      },
    });

    if (!project) {
      return NextResponse.json({
        totalSheets: 0,
        totalRows: 0,
        totalLogs: 0,
        avgLatency: 0,
        successRate: 100,
        endpoints: [],
        logs: [],
      });
    }

    // Get the count of api logs in the user's project
    const apiLogsCount = await prisma.apiLog.count({
      where: { projectId: project.id },
    });

    // Get average latency
    const latencyAgg = await prisma.apiLog.aggregate({
      where: { projectId: project.id },
      _avg: {
        latency: true,
      },
    });
    const avgLatency = Math.round(latencyAgg._avg.latency || 0);

    // Get success rate (status < 400)
    const errorLogsCount = await prisma.apiLog.count({
      where: {
        projectId: project.id,
        status: { gte: 400 },
      },
    });
    const successRate = apiLogsCount > 0 
      ? Math.round(((apiLogsCount - errorLogsCount) / apiLogsCount) * 100) 
      : 100;

    // Get top endpoints grouped by path
    const endpointGroups = await prisma.apiLog.groupBy({
      by: ["path"],
      where: { projectId: project.id },
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: "desc",
        },
      },
      take: 4,
    });

    const totalHits = endpointGroups.reduce((acc, curr) => acc + curr._count.id, 0);
    const endpoints = endpointGroups.map((g, index) => {
      const colors = ["bg-cyan-400", "bg-purple-400", "bg-emerald-400", "bg-amber-400"];
      return {
        path: g.path,
        hits: g._count.id,
        percentage: totalHits > 0 ? Math.round((g._count.id / totalHits) * 100) : 0,
        color: colors[index % colors.length],
      };
    });

    // Get recent logs
    const recentLogs = await prisma.apiLog.findMany({
      where: { projectId: project.id },
      orderBy: { createdAt: "desc" },
      take: 8,
    });

    // Compute total rows across all connected sheets
    let totalRows = 0;
    try {
      const oauth2Client = await getGoogleAuthClient(session.user.id);
      const sheetsApi = google.sheets({ version: "v4", auth: oauth2Client });

      for (const sheet of project.sheets) {
        try {
          const response = await sheetsApi.spreadsheets.values.get({
            spreadsheetId: sheet.spreadsheetId,
            range: `'${sheet.sheetName}'!A1:A2000`, // retrieve only first column
          });
          const values = response.data.values || [];
          if (values.length > 0) {
            // Number of rows is values.length - 1 (subtract header row)
            totalRows += Math.max(0, values.length - 1);
          }
        } catch (e) {
          console.error(`Failed to fetch row count for sheet ${sheet.name}:`, e);
        }
      }
    } catch (e) {
      console.error("Google auth failure during stats collection:", e);
    }

    return NextResponse.json({
      totalSheets: project.sheets.length,
      totalRows,
      totalLogs: apiLogsCount,
      avgLatency,
      successRate,
      endpoints,
      logs: recentLogs.map(log => ({
        id: log.id,
        user: log.method === "GET" ? "API Key" : "Client User",
        action: log.method === "POST" ? "inserted row in" : log.method === "PATCH" ? "updated row in" : log.method === "DELETE" ? "deleted row in" : "queried table",
        target: log.path.split("/").pop() || "table",
        time: formatRelativeTime(new Date(log.createdAt)),
        type: log.method === "POST" ? "insert" : log.method === "PATCH" ? "update" : log.method === "DELETE" ? "delete" : "query"
      })),
    });
  } catch (error: any) {
    console.error("Analytics endpoint error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);

  if (diffSecs < 60) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return date.toLocaleDateString();
}
