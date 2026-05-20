import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { google } from "googleapis";
import { getGoogleAuthClient } from "@/lib/google-auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ tableName: string }> }
) {
  const startTime = Date.now();
  
  // Await params promise as required in latest Next.js versions
  const resolvedParams = await params;
  const tableName = resolvedParams.tableName.toLowerCase();

  try {
    // 1. Authenticate API Key from headers or query params
    const authHeader = request.headers.get("Authorization");
    const { searchParams } = new URL(request.url);
    
    let apiKeyStr = "";
    if (authHeader && authHeader.startsWith("Bearer ")) {
      apiKeyStr = authHeader.substring(7);
    } else {
      apiKeyStr = searchParams.get("key") || "";
    }

    if (!apiKeyStr) {
      return NextResponse.json({ error: "Unauthorized: Missing API Key" }, { status: 401 });
    }

    // Find the API Key in the database
    const apiKeyDoc = await prisma.apiKey.findFirst({
      where: { key: apiKeyStr },
      include: {
        project: {
          include: {
            sheets: true,
          },
        },
      },
    });

    if (!apiKeyDoc || !apiKeyDoc.project) {
      return NextResponse.json({ error: "Unauthorized: Invalid API Key" }, { status: 401 });
    }

    const project = apiKeyDoc.project;

    // 2. Find the Sheet connection matching the tableName in the project
    const sheetNode = project.sheets.find(s => s.name.toLowerCase() === tableName);
    if (!sheetNode) {
      return NextResponse.json({ error: `Not Found: No connected sheet table named '${tableName}'` }, { status: 404 });
    }

    // 3. Parse incoming JSON row payload
    const body = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Bad Request: JSON object body expected" }, { status: 400 });
    }

    // 4. Fetch Google OAuth Client with auto-refreshing tokens
    const oauth2Client = await getGoogleAuthClient(project.userId);
    const sheetsApi = google.sheets({ version: "v4", auth: oauth2Client });

    // Fetch the headers to align columns correctly
    const gridRes = await sheetsApi.spreadsheets.values.get({
      spreadsheetId: sheetNode.spreadsheetId,
      range: `'${sheetNode.sheetName}'!A1:Z1`,
    });
    
    let headers = gridRes.data.values?.[0] || [];
    let cleanHeaders = headers.map((h: string) => h.trim().toLowerCase().replace(/\s+/g, "_"));
    
    let headersUpdated = false;
    const bodyKeys = Object.keys(body);

    // Self-healing: if the spreadsheet tab has no headers, auto-initialize them from the JSON keys!
    if (cleanHeaders.length === 0) {
      if (bodyKeys.length === 0) {
        return NextResponse.json({ error: "Bad Request: JSON object cannot be empty to initialize headers." }, { status: 400 });
      }

      // Ensure 'id' column is present first as a default index key
      if (!bodyKeys.includes("id")) {
        bodyKeys.unshift("id");
      }

      headers = bodyKeys;
      cleanHeaders = bodyKeys.map(h => h.trim().toLowerCase().replace(/\s+/g, "_"));
      headersUpdated = true;
    } else {
      // Dynamic columns: automatically add new keys from incoming JSON to the headers
      for (const key of bodyKeys) {
        const cleanKey = key.trim().toLowerCase().replace(/\s+/g, "_");
        if (!cleanHeaders.includes(cleanKey)) {
          headers.push(key);
          cleanHeaders.push(cleanKey);
          headersUpdated = true;
        }
      }
    }

    if (headersUpdated) {
      // Write headers to row A1 of the tab
      await sheetsApi.spreadsheets.values.update({
        spreadsheetId: sheetNode.spreadsheetId,
        range: `'${sheetNode.sheetName}'!A1`,
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [headers],
        },
      });
    }

    // Construct values array in precise order of header columns
    const appendValues = cleanHeaders.map(header => {
      // Check if body has a key that matches this clean header when lowercased
      const originalKey = Object.keys(body).find(k => k.trim().toLowerCase().replace(/\s+/g, "_") === header) || header;
      const val = body[originalKey];
      if (val === undefined || val === null) {
        // Fallback for ID if empty
        if (header === "id") {
          return Date.now().toString().substring(5); // generate neat shorter dynamic ID
        }
        return "";
      }
      return String(val);
    });

    // 6. Append the row to Google Sheets
    const appendRes = await sheetsApi.spreadsheets.values.append({
      spreadsheetId: sheetNode.spreadsheetId,
      range: `'${sheetNode.sheetName}'!A1`,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [appendValues],
      },
    });

    // Update API Key lastUsed
    await prisma.apiKey.update({
      where: { id: apiKeyDoc.id },
      data: { lastUsed: new Date() },
    });

    // Log the API call
    const latency = Date.now() - startTime;
    await prisma.apiLog.create({
      data: {
        projectId: project.id,
        method: "POST",
        path: `/api/v1/${tableName}`,
        status: 201,
        latency,
      },
    });

    return NextResponse.json({ 
      success: true, 
      message: "Row appended successfully", 
      data: body,
      updatedRange: appendRes.data.updates?.updatedRange
    }, { status: 201 });

  } catch (error: any) {
    console.error("External API mutation error:", error);
    
    try {
      const latency = Date.now() - startTime;
      const authHeader = request.headers.get("Authorization");
      let apiKeyStr = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : "";
      if (!apiKeyStr) {
        const { searchParams } = new URL(request.url);
        apiKeyStr = searchParams.get("key") || "";
      }
      const keyDoc = await prisma.apiKey.findFirst({ where: { key: apiKeyStr } });
      if (keyDoc) {
        await prisma.apiLog.create({
          data: {
            projectId: keyDoc.projectId,
            method: "POST",
            path: `/api/v1/${tableName}`,
            status: 500,
            latency,
          },
        });
      }
    } catch {}

    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ tableName: string }> }
) {
  const startTime = Date.now();
  const resolvedParams = await params;
  const tableName = resolvedParams.tableName.toLowerCase();

  try {
    const authHeader = request.headers.get("Authorization");
    const { searchParams } = new URL(request.url);
    
    let apiKeyStr = "";
    if (authHeader && authHeader.startsWith("Bearer ")) {
      apiKeyStr = authHeader.substring(7);
    } else {
      apiKeyStr = searchParams.get("key") || "";
    }

    if (!apiKeyStr) {
      return NextResponse.json({ error: "Unauthorized: Missing API Key" }, { status: 401 });
    }

    const apiKeyDoc = await prisma.apiKey.findFirst({
      where: { key: apiKeyStr },
      include: {
        project: {
          include: {
            sheets: true,
          },
        },
      },
    });

    if (!apiKeyDoc || !apiKeyDoc.project) {
      return NextResponse.json({ error: "Unauthorized: Invalid API Key" }, { status: 401 });
    }

    const project = apiKeyDoc.project;

    // 2. Find the Sheet connection matching the tableName in the project
    const sheetNode = project.sheets.find(s => s.name.toLowerCase() === tableName);
    if (!sheetNode) {
      return NextResponse.json({ error: `Not Found: No connected sheet table named '${tableName}'` }, { status: 404 });
    }

    // 3. Fetch Google OAuth Client with auto-refreshing tokens
    const oauth2Client = await getGoogleAuthClient(project.userId);
    const sheetsApi = google.sheets({ version: "v4", auth: oauth2Client });

    // 4. Fetch the entire grid range
    const gridRes = await sheetsApi.spreadsheets.values.get({
      spreadsheetId: sheetNode.spreadsheetId,
      range: `'${sheetNode.sheetName}'!A1:Z2000`, // Support reading up to 2000 rows initially
    });

    const rows = gridRes.data.values || [];
    if (rows.length === 0) {
      return NextResponse.json([]);
    }

    const headers = rows[0] || [];
    const cleanHeaders = headers.map(h => h.trim().toLowerCase().replace(/\s+/g, "_"));

    // Map rows to JSON objects
    const parsedRows = rows.slice(1).map((rowArray, index) => {
      const record: any = {};
      cleanHeaders.forEach((header, colIndex) => {
        let cellVal = rowArray[colIndex];
        if (cellVal === "true" || cellVal === "TRUE") cellVal = true;
        else if (cellVal === "false" || cellVal === "FALSE") cellVal = false;
        
        const numeric = Number(cellVal);
        if (!isNaN(numeric) && cellVal !== "" && cellVal !== null && typeof cellVal !== "boolean") {
          cellVal = numeric;
        }
        record[header] = cellVal !== undefined ? cellVal : "";
      });
      // Fallback unique id
      if (!record.id) record.id = (index + 1).toString();
      return record;
    });

    // 5. Apply filters & query limits
    const limit = parseInt(searchParams.get("limit") || "1000", 10);
    
    let filtered = parsedRows;
    searchParams.forEach((val, key) => {
      if (key === "limit" || key === "key") return;
      
      const colKey = key.toLowerCase().replace(/\s+/g, "_");
      if (cleanHeaders.includes(colKey)) {
        let filterVal = val;
        let op = "eq";
        
        if (val.includes(".")) {
          const parts = val.split(".");
          op = parts[0];
          filterVal = parts.slice(1).join(".");
        }
        
        filtered = filtered.filter(row => {
          const cellStr = String(row[colKey] ?? "").toLowerCase();
          const targetStr = filterVal.toLowerCase();
          
          if (op === "eq") return cellStr === targetStr;
          if (op === "ne") return cellStr !== targetStr;
          if (op === "contains") return cellStr.includes(targetStr);
          if (op === "gt") return Number(cellStr) > Number(targetStr);
          if (op === "lt") return Number(cellStr) < Number(targetStr);
          return cellStr === targetStr;
        });
      }
    });

    const finalRows = filtered.slice(0, limit);

    // Update API Key lastUsed
    await prisma.apiKey.update({
      where: { id: apiKeyDoc.id },
      data: { lastUsed: new Date() },
    });

    // Log the API call
    const latency = Date.now() - startTime;
    await prisma.apiLog.create({
      data: {
        projectId: project.id,
        method: "GET",
        path: `/api/v1/${tableName}`,
        status: 200,
        latency,
      },
    });

    return NextResponse.json(finalRows);

  } catch (error: any) {
    console.error("External API GET query error:", error);
    
    try {
      const latency = Date.now() - startTime;
      const authHeader = request.headers.get("Authorization");
      let apiKeyStr = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : "";
      if (!apiKeyStr) {
        const { searchParams } = new URL(request.url);
        apiKeyStr = searchParams.get("key") || "";
      }
      const keyDoc = await prisma.apiKey.findFirst({ where: { key: apiKeyStr } });
      if (keyDoc) {
        await prisma.apiLog.create({
          data: {
            projectId: keyDoc.projectId,
            method: "GET",
            path: `/api/v1/${resolvedParams.tableName.toLowerCase()}`,
            status: 500,
            latency,
          },
        });
      }
    } catch {}

    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
