import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { google } from "googleapis";
import { getGoogleAuthClient } from "@/lib/google-auth";

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "auth_required" }, { status: 401 });
    }

    // Fetch Google OAuth Client with auto-refreshing tokens
    const oauth2Client = await getGoogleAuthClient(session.user.id);

    const { searchParams } = new URL(request.url);
    const spreadsheetId = searchParams.get("spreadsheetId");
    const sheetTabName = searchParams.get("sheetTabName");

    // Scenario 1: Fetch row/grid data if spreadsheetId and sheetTabName are specified
    if (spreadsheetId && sheetTabName) {
      const sheetsApi = google.sheets({ version: "v4", auth: oauth2Client });
      const response = await sheetsApi.spreadsheets.values.get({
        spreadsheetId,
        range: `'${sheetTabName}'!A1:Z1000`,
      });
      const rows = response.data.values || [];
      return NextResponse.json({ rows });
    }

    // Scenario 2: Fetch sheets/tabs list if only spreadsheetId is specified
    if (spreadsheetId) {
      const sheetsApi = google.sheets({ version: "v4", auth: oauth2Client });
      const doc = await sheetsApi.spreadsheets.get({
        spreadsheetId,
      });
      const sheets = doc.data.sheets?.map(s => ({
        title: s.properties?.title || "",
        sheetId: s.properties?.sheetId || 0,
      })) || [];
      return NextResponse.json({ sheets });
    }

    // Scenario 3: List spreadsheets in Drive (default)
    const drive = google.drive({ version: "v3", auth: oauth2Client });
    const driveResponse = await drive.files.list({
      q: "mimeType='application/vnd.google-apps.spreadsheet'",
      fields: "files(id, name, modifiedTime)",
      orderBy: "modifiedTime desc",
      pageSize: 50,
    });

    return NextResponse.json({ files: driveResponse.data.files || [] });
  } catch (error: any) {
    console.error("Google sheets api error:", error);
    return NextResponse.json({ error: error.message || "Failed to query Google API" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "auth_required" }, { status: 401 });
    }

    // Fetch Google OAuth Client with auto-refreshing tokens
    const oauth2Client = await getGoogleAuthClient(session.user.id);
    const sheetsApi = google.sheets({ version: "v4", auth: oauth2Client });

    const { action, spreadsheetId, sheetTabName, rowNumber, colIndex, values, sheetId } = await request.json();

    if (!spreadsheetId || !sheetTabName) {
      return NextResponse.json({ error: "Missing spreadsheetId or sheetTabName" }, { status: 400 });
    }

    if (action === "append") {
      const response = await sheetsApi.spreadsheets.values.append({
        spreadsheetId,
        range: `'${sheetTabName}'!A1`,
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [values],
        },
      });
      return NextResponse.json({ success: true, updatedRange: response.data.updates?.updatedRange });
    }

    if (action === "update") {
      if (!rowNumber) {
        return NextResponse.json({ error: "Missing rowNumber for update action" }, { status: 400 });
      }
      const response = await sheetsApi.spreadsheets.values.update({
        spreadsheetId,
        range: `'${sheetTabName}'!A${rowNumber}`,
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [values],
        },
      });
      return NextResponse.json({ success: true, updatedRange: response.data.updatedRange });
    }

    if (action === "delete") {
      if (!rowNumber) {
        return NextResponse.json({ error: "Missing rowNumber for delete action" }, { status: 400 });
      }
      
      let targetSheetId = sheetId;
      if (targetSheetId === undefined || targetSheetId === null) {
        const doc = await sheetsApi.spreadsheets.get({ spreadsheetId });
        const match = doc.data.sheets?.find(s => s.properties?.title === sheetTabName);
        if (match) {
          targetSheetId = match.properties?.sheetId;
        }
      }

      if (targetSheetId !== undefined && targetSheetId !== null) {
        await sheetsApi.spreadsheets.batchUpdate({
          spreadsheetId,
          requestBody: {
            requests: [
              {
                deleteDimension: {
                  range: {
                    sheetId: targetSheetId,
                    dimension: "ROWS",
                    startIndex: rowNumber - 1, // 0-indexed
                    endIndex: rowNumber,
                  },
                },
              },
            ],
          },
        });
      } else {
        await sheetsApi.spreadsheets.values.clear({
          spreadsheetId,
          range: `'${sheetTabName}'!A${rowNumber}:Z${rowNumber}`,
        });
      }

      return NextResponse.json({ success: true });
    }

    if (action === "deleteColumn") {
      if (colIndex === undefined || colIndex === null) {
        return NextResponse.json({ error: "Missing colIndex for deleteColumn action" }, { status: 400 });
      }
      
      let targetSheetId = sheetId;
      if (targetSheetId === undefined || targetSheetId === null) {
        const doc = await sheetsApi.spreadsheets.get({ spreadsheetId });
        const match = doc.data.sheets?.find(s => s.properties?.title === sheetTabName);
        if (match) {
          targetSheetId = match.properties?.sheetId;
        }
      }

      if (targetSheetId !== undefined && targetSheetId !== null) {
        await sheetsApi.spreadsheets.batchUpdate({
          spreadsheetId,
          requestBody: {
            requests: [
              {
                deleteDimension: {
                  range: {
                    sheetId: targetSheetId,
                    dimension: "COLUMNS",
                    startIndex: colIndex, // 0-indexed
                    endIndex: colIndex + 1,
                  },
                },
              },
            ],
          },
        });
        return NextResponse.json({ success: true });
      } else {
        return NextResponse.json({ error: "Could not resolve sheetId for column deletion" }, { status: 400 });
      }
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("Google sheets API mutation error:", error);
    return NextResponse.json({ error: error.message || "Failed to perform sheet operation" }, { status: 500 });
  }
}
