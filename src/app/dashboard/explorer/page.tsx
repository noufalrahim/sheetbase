"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Database, 
  Search, 
  Sparkles, 
  Download, 
  Plus, 
  Grid, 
  Kanban, 
  Calendar, 
  Layers, 
  SlidersHorizontal, 
  ArrowUpDown, 
  ChevronRight, 
  HelpCircle, 
  ArrowUpRight, 
  Trash2, 
  X, 
  Check,
  RefreshCw,
  AlertTriangle,
  Save,
  MoreHorizontal,
  ArrowDown,
  ArrowUp
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";

export default function DatabaseExplorerPage() {
  return (
    <Suspense fallback={
      <div className="h-full w-full flex flex-col items-center justify-center py-32 space-y-4 bg-background min-h-[calc(100vh-4rem)]">
        <RefreshCw className="w-8 h-8 animate-spin text-primary" />
        <p className="text-xs text-muted-foreground font-mono animate-pulse">Loading database explorer...</p>
      </div>
    }>
      <DatabaseExplorerPageContent />
    </Suspense>
  );
}

function DatabaseExplorerPageContent() {
  const searchParams = useSearchParams();
  const activeSheetParam = searchParams.get("sheet") || "";
  
  const [sheetName, setSheetName] = useState(activeSheetParam);
  
  // Dynamic table columns and rows state
  const [columns, setColumns] = useState<string[]>([]);
  const [rows, setRows] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutationLoading, setIsMutationLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  // Active spreadsheet database config node
  const [activeSheetNode, setActiveSheetNode] = useState<any | null>(null);
  
  // Checked row IDs
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Sorted col config
  const [sortConfig, setSortConfig] = useState<{ col: string, direction: "asc" | "desc" } | null>(null);
  // Single column to delete
  const [colToDelete, setColToDelete] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  
  // Selected row for Inspector Drawer
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [drawerRow, setDrawerRow] = useState<any | null>(null);

  // Delete modal state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteMode, setDeleteMode] = useState<"single" | "bulk" | "col" | null>(null);

  // Sync sheetName when query param changes
  useEffect(() => {
    setSheetName(activeSheetParam);
    setSelectedRowId(null);
  }, [activeSheetParam]);

  // Main loader: checks if sheet is mock or real Google Sheet
  const refreshTable = async () => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const sheetsRes = await fetch("/api/sheets");
      let sheetsList: any[] = [];
      if (sheetsRes.ok) {
        const data = await sheetsRes.json();
        sheetsList = data.sheets || [];
      }

      const match = sheetsList.find(s => s.name.toLowerCase() === sheetName.toLowerCase());

      if (match) {
        setActiveSheetNode(match);
        const dataRes = await fetch(`/api/google/sheets?spreadsheetId=${match.spreadsheetId}&sheetTabName=${match.sheetName}`);
        
        if (!dataRes.ok) {
          const err = await dataRes.json();
          throw new Error(err.error || "Failed to load Google Sheet data. Make sure Google integration is signed in.");
        }

        const { rows: sheetRows } = await dataRes.json();

        if (sheetRows && sheetRows.length > 0) {
          const rawHeaders = sheetRows[0];
          const cleanHeaders = rawHeaders.map((h: string) => h.trim().toLowerCase().replace(/\s+/g, "_"));
          setColumns(cleanHeaders);

          const parsed = sheetRows.slice(1).map((rowArray: any[], index: number) => {
            const record: any = {};
            cleanHeaders.forEach((header: string, colIndex: number) => {
              let cellVal = rowArray[colIndex];
              if (cellVal === "true" || cellVal === "TRUE") cellVal = true;
              else if (cellVal === "false" || cellVal === "FALSE") cellVal = false;
              
              const numeric = Number(cellVal);
              if (!isNaN(numeric) && cellVal !== "" && cellVal !== null && typeof cellVal !== "boolean") {
                cellVal = numeric;
              }
              record[header] = cellVal;
            });

            if (!record.id) record.id = (index + 1).toString();
            return record;
          });

          setRows(parsed);
        } else {
          setColumns([]);
          setRows([]);
        }
      } else {
        setActiveSheetNode(null);
        if (sheetsList.length > 0) {
          window.location.href = `/dashboard/explorer?sheet=${sheetsList[0].name}`;
          return;
        } else {
          setColumns([]);
          setRows([]);
        }
      }
    } catch (err: any) {
      console.error("Failed to load spreadsheet:", err);
      setErrorMsg(err.message || "An unexpected error occurred while fetching sheet values.");
      setColumns([]);
      setRows([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshTable();
  }, [sheetName]);

  // Sync drawer selection
  useEffect(() => {
    if (selectedRowId) {
      const match = rows.find(r => r.id === selectedRowId);
      if (match) {
        setDrawerRow({ ...match });
      }
    } else {
      setDrawerRow(null);
    }
  }, [selectedRowId, rows]);

  // Toggle selection
  const toggleSelectRow = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredRows.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredRows.map(r => r.id));
    }
  };

  const handleDrawerChange = (field: string, value: any) => {
    if (!drawerRow) return;
    const updated = { ...drawerRow, [field]: value };
    setDrawerRow(updated);
  };

  // Perform CRUD operations
  const handleAddNewRow = async () => {
    if (isMutationLoading) return;

    if (!activeSheetNode) {
      // Mock append local row
      const newId = (rows.length + 1001).toString();
      const newRecord: any = { id: newId };
      columns.forEach(col => {
        if (col !== "id") newRecord[col] = "";
      });
      setRows([newRecord, ...rows]);
      setSelectedRowId(newId);
      return;
    }

    try {
      setIsMutationLoading(true);
      const emptyRowValues = columns.map(c => "");
      const idIndex = columns.indexOf("id");
      if (idIndex !== -1) {
        emptyRowValues[idIndex] = (rows.length + 1).toString();
      }

      const res = await fetch("/api/google/sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "append",
          spreadsheetId: activeSheetNode.spreadsheetId,
          sheetTabName: activeSheetNode.sheetName,
          values: emptyRowValues,
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to append row");
      }

      await refreshTable();
    } catch (err: any) {
      alert(err.message || "Failed to add new row.");
    } finally {
      setIsMutationLoading(false);
    }
  };

  const handleSaveRow = async () => {
    if (!drawerRow || isMutationLoading) return;

    if (!activeSheetNode) {
      // Mock update local state
      const updatedRows = rows.map(r => r.id === drawerRow.id ? drawerRow : r);
      setRows(updatedRows);
      alert("Mock row updated successfully!");
      return;
    }

    try {
      setIsMutationLoading(true);
      const rowIndex = rows.findIndex(r => r.id === drawerRow.id);
      if (rowIndex === -1) throw new Error("Row not found in current dataset");

      const rowNumber = rowIndex + 2; // header is row 1
      const cellValues = columns.map(col => drawerRow[col] ?? "");

      const res = await fetch("/api/google/sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update",
          spreadsheetId: activeSheetNode.spreadsheetId,
          sheetTabName: activeSheetNode.sheetName,
          rowNumber,
          values: cellValues,
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to update row");
      }

      await refreshTable();
      alert("Row saved successfully to Google Sheet!");
    } catch (err: any) {
      alert(err.message || "Failed to save changes.");
    } finally {
      setIsMutationLoading(false);
    }
  };

  const confirmDeleteRow = () => {
    setDeleteMode("single");
    setDeleteDialogOpen(true);
  };

  const handleDeleteRow = async () => {
    if (!drawerRow || isMutationLoading) return;

    if (!activeSheetNode) {
      // Mock delete local state
      const updatedRows = rows.filter(r => r.id !== drawerRow.id);
      setRows(updatedRows);
      setSelectedRowId(null);
      setDeleteDialogOpen(false);
      return;
    }

    try {
      setIsMutationLoading(true);
      const rowIndex = rows.findIndex(r => r.id === drawerRow.id);
      if (rowIndex === -1) throw new Error("Row not found in current dataset");

      const rowNumber = rowIndex + 2; // header is row 1

      const res = await fetch("/api/google/sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete",
          spreadsheetId: activeSheetNode.spreadsheetId,
          sheetTabName: activeSheetNode.sheetName,
          rowNumber,
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to delete row");
      }

      setSelectedRowId(null);
      setDeleteDialogOpen(false);
      await refreshTable();
      // Use toast or leave alert for success message
    } catch (err: any) {
      alert(err.message || "Failed to delete row.");
    } finally {
      setIsMutationLoading(false);
    }
  };

  const confirmDeleteSelectedRows = () => {
    setDeleteMode("bulk");
    setDeleteDialogOpen(true);
  };

  const handleDeleteSelectedRows = async () => {
    if (selectedIds.length === 0 || isMutationLoading) return;

    if (!activeSheetNode) {
      // Mock delete local state
      const updatedRows = rows.filter(r => !selectedIds.includes(r.id));
      setRows(updatedRows);
      setSelectedIds([]);
      if (selectedRowId && selectedIds.includes(selectedRowId)) {
        setSelectedRowId(null);
      }
      setDeleteDialogOpen(false);
      return;
    }

    try {
      setIsMutationLoading(true);
      // We must delete from bottom up (highest index first) to avoid shifting row numbers for subsequent deletions
      const rowsToDelete = selectedIds
        .map(id => {
          const index = rows.findIndex(r => r.id === id);
          return { id, index, rowNumber: index + 2 }; // header is row 1
        })
        .filter(item => item.index !== -1)
        .sort((a, b) => b.index - a.index); // sort descending

      for (const item of rowsToDelete) {
        const res = await fetch("/api/google/sheets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "delete",
            spreadsheetId: activeSheetNode.spreadsheetId,
            sheetTabName: activeSheetNode.sheetName,
            rowNumber: item.rowNumber,
          })
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || `Failed to delete row ${item.rowNumber}`);
        }
      }

      setSelectedIds([]);
      if (selectedRowId && selectedIds.includes(selectedRowId)) {
        setSelectedRowId(null);
      }
      setDeleteDialogOpen(false);
      await refreshTable();
    } catch (err: any) {
      alert(err.message || "Failed to delete selected rows.");
    } finally {
      setIsMutationLoading(false);
    }
  };

  const confirmDeleteCol = (col: string) => {
    setColToDelete(col);
    setDeleteMode("col");
    setDeleteDialogOpen(true);
  };

  const handleDeleteCol = async () => {
    if (!colToDelete || isMutationLoading) return;

    if (!activeSheetNode) {
      // Mock delete local state
      const updatedCols = columns.filter(c => c !== colToDelete);
      setColumns(updatedCols);
      setColToDelete(null);
      setDeleteDialogOpen(false);
      return;
    }

    try {
      setIsMutationLoading(true);
      const colIndex = columns.indexOf(colToDelete);
      if (colIndex === -1) throw new Error("Column not found in current dataset");

      const res = await fetch("/api/google/sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "deleteColumn",
          spreadsheetId: activeSheetNode.spreadsheetId,
          sheetTabName: activeSheetNode.sheetName,
          colIndex: colIndex,
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || `Failed to delete column ${colToDelete}`);
      }

      setColToDelete(null);
      setDeleteDialogOpen(false);
      await refreshTable();
    } catch (err: any) {
      alert(err.message || "Failed to delete column.");
    } finally {
      setIsMutationLoading(false);
    }
  };


  // Perform search query filtering
  const filteredRows = rows.filter(r => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    
    return Object.values(r).some(val => 
      String(val).toLowerCase().includes(query)
    );
  });

  const sortedRows = [...filteredRows].sort((a, b) => {
    if (!sortConfig) return 0;
    const valA = String(a[sortConfig.col] ?? "");
    const valB = String(b[sortConfig.col] ?? "");
    
    const numA = Number(valA);
    const numB = Number(valB);
    
    let result = 0;
    if (!isNaN(numA) && !isNaN(numB) && valA.trim() !== "" && valB.trim() !== "") {
      if (numA < numB) result = -1;
      else if (numA > numB) result = 1;
    } else {
      result = valA.localeCompare(valB);
    }
    
    return sortConfig.direction === "asc" ? result : -result;
  });

  if (!sheetName && !isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-background min-h-[calc(100vh-4rem)] text-foreground text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-primary/15 text-primary flex items-center justify-center border border-primary/25 shadow-[0_0_20px_rgba(16,185,129,0.1)] animate-pulse">
          <Database className="w-8 h-8 stroke-[2]" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold">No Connected Sheets Found</h2>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
            Link a Google Spreadsheet tab to sync your rows in real-time, view them interactively, and query them using our REST API.
          </p>
        </div>
        <Button 
          onClick={() => window.dispatchEvent(new Event("open-connect-sheet-modal"))}
          className="bg-primary hover:bg-[#0fa472] text-black font-extrabold text-xs h-10 px-5 rounded-xl border-none transition-all shadow-[0_0_15px_rgba(16,185,129,0.25)] flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Link Google Sheet
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col xl:flex-row bg-background min-h-[calc(100vh-4rem)]">
      
      {/* Left Main explorer grid column */}
      <div className="flex-1 flex flex-col min-w-0 border-b xl:border-b-0 xl:border-r border-border">
        
        {/* Table Title Block */}
        <div className="p-6 border-b border-border bg-card/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2 lowercase font-mono">
              <Database className="w-5 h-5 text-primary" /> {sheetName}
            </h2>
            <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
              {isLoading ? "Fetching real-time rows..." : `${rows.length} rows · ${columns.length} columns · synced just now`}
            </p>
          </div>

          {/* Quick Search & AI actions */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <input 
                type="text"
                placeholder="Search rows..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-44 pl-8 pr-3 py-1.5 bg-secondary border border-border rounded-lg text-xs outline-none focus:border-primary transition-all text-foreground placeholder:text-muted-foreground"
              />
            </div>
            
            <Button variant="ghost" className="h-8 text-xs hover:bg-black/5 dark:bg-black/5 dark:bg-white/5 text-muted-foreground hover:text-foreground flex items-center gap-1.5 border border-border px-2.5 rounded-lg">
              <Sparkles className="w-3.5 h-3.5 text-primary" /> Ask AI
            </Button>
            
            <Button variant="ghost" className="h-8 text-xs hover:bg-black/5 dark:bg-black/5 dark:bg-white/5 text-muted-foreground hover:text-foreground flex items-center gap-1.5 border border-border px-2.5 rounded-lg">
              <Download className="w-3.5 h-3.5" /> Export
            </Button>
          </div>
        </div>

        {/* Dynamic tabs & selectors */}
        <div className="px-6 py-3 border-b border-border bg-card/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-muted-foreground">
            <Grid className="w-4 h-4 text-primary" />
            <span>Spreadsheet Grid View</span>
          </div>

          <div className="flex items-center gap-2">
            {selectedIds.length > 0 && (
              <Button 
                onClick={confirmDeleteSelectedRows}
                disabled={isMutationLoading}
                className="h-7 px-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-sm mr-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete ({selectedIds.length})
              </Button>
            )}
            <button className="flex items-center gap-1.5 px-2.5 py-1 bg-secondary hover:bg-border border border-border text-xs text-muted-foreground hover:text-foreground rounded-lg transition-all font-semibold">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filter
            </button>
            <button className="flex items-center gap-1.5 px-2.5 py-1 bg-secondary hover:bg-border border border-border text-xs text-muted-foreground hover:text-foreground rounded-lg transition-all font-semibold">
              <ArrowUpDown className="w-3.5 h-3.5" /> Sort
            </button>
            <Button 
              onClick={handleAddNewRow}
              disabled={isMutationLoading}
              className="h-7 px-3 bg-primary hover:bg-[#0fa472] border-none text-xs text-black font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
            >
              <Plus className="w-3.5 h-3.5" /> New Row
            </Button>
          </div>
        </div>

        {/* Live error alerts */}
        {errorMsg && (
          <div className="mx-6 mt-4 p-4 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs rounded-xl flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <div>
              <p className="font-bold">Database Notice</p>
              <p className="mt-0.5 opacity-90 leading-relaxed font-mono">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* Scrollable Data Table Grid */}
        <div className="flex-1 overflow-auto custom-scrollbar">
          {isLoading ? (
            <div className="h-full w-full flex flex-col items-center justify-center py-32 space-y-4">
              <RefreshCw className="w-8 h-8 animate-spin text-primary" />
              <p className="text-xs text-muted-foreground font-mono animate-pulse">Syncing table nodes from Google sheets...</p>
            </div>
          ) : columns.length === 0 ? (
            <div className="h-full w-full flex flex-col items-center justify-center py-32 px-6 text-center space-y-4">
              <Database className="w-12 h-12 text-muted-foreground opacity-35" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-foreground">Empty Sheet / No Columns Detected</p>
                <p className="text-xs text-muted-foreground max-w-sm leading-relaxed font-sans">
                  This table does not have any headers or rows yet. Run cURL or write rows from the API Playground to auto-initialize headers and populate this database.
                </p>
              </div>
            </div>
          ) : (
            <table className="w-full border-collapse text-left text-xs font-mono select-none">
              <thead>
                <tr className="border-b border-border bg-card/40 text-muted-foreground font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-3 w-10 text-center sticky top-0 bg-card z-10">
                    <div className="flex items-center justify-center">
                      <input 
                        type="checkbox" 
                        checked={selectedIds.length === filteredRows.length && filteredRows.length > 0}
                        onChange={toggleSelectAll}
                        className="w-4 h-4 rounded border-border bg-secondary text-primary accent-[#10b981] cursor-pointer"
                      />
                    </div>
                  </th>
                  {columns.map((col) => (
                    <th key={col} className="p-3 sticky top-0 bg-card z-10 group/th">
                      <div className="flex items-center justify-between gap-2">
                        <span>{col === "id" ? "# id" : `T ${col}`}</span>
                        
                        {col !== "id" && (
                          <DropdownMenu>
                            <DropdownMenuTrigger className="p-0.5 rounded opacity-0 group-hover/th:opacity-100 hover:bg-border text-muted-foreground transition-all outline-none">
                              <MoreHorizontal className="w-3.5 h-3.5" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="bg-card border-border text-foreground min-w-32 z-50">
                              <DropdownMenuSub>
                                <DropdownMenuSubTrigger className="hover:bg-border hover:text-foreground text-xs py-1.5 focus:bg-border focus:text-foreground outline-none cursor-pointer">
                                  <ArrowUpDown className="w-3.5 h-3.5 mr-2" /> Sort Column
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent className="bg-card border-border text-foreground z-50 ml-1">
                                  <DropdownMenuItem 
                                    onClick={() => setSortConfig({ col, direction: 'asc' })}
                                    className="hover:bg-border hover:text-foreground text-xs py-1.5 cursor-pointer focus:bg-border focus:text-foreground"
                                  >
                                    <ArrowUp className="w-3.5 h-3.5 mr-2" /> Sort Ascending (A-Z)
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => setSortConfig({ col, direction: 'desc' })}
                                    className="hover:bg-border hover:text-foreground text-xs py-1.5 cursor-pointer focus:bg-border focus:text-foreground"
                                  >
                                    <ArrowDown className="w-3.5 h-3.5 mr-2" /> Sort Descending (Z-A)
                                  </DropdownMenuItem>
                                </DropdownMenuSubContent>
                              </DropdownMenuSub>
                              <DropdownMenuSeparator className="bg-border" />
                              <DropdownMenuItem 
                                onClick={() => confirmDeleteCol(col)}
                                className="text-rose-400 focus:text-rose-300 hover:bg-rose-500/10 focus:bg-rose-500/10 text-xs py-1.5 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete Column
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1c1e27]/50">
                {sortedRows.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length + 1} className="py-24 text-center text-muted-foreground">
                      No rows match current search query.
                    </td>
                  </tr>
                ) : (
                  sortedRows.map((row) => {
                    const isChecked = selectedIds.includes(row.id);
                    const isSelectedForEdit = selectedRowId === row.id;
                    
                    return (
                      <tr 
                        key={row.id}
                        onClick={() => setSelectedRowId(row.id)}
                        className={`cursor-pointer hover:bg-black/5 dark:bg-black/5 dark:bg-white/5 transition-all group ${
                          isChecked ? "bg-primary/5 border-l border-l-[#10b981]" : ""
                        } ${isSelectedForEdit ? "bg-black/5 dark:bg-black/5 dark:bg-white/5 border-r-2 border-r-[#10b981]" : ""}`}
                      >
                        <td className="p-3 w-10 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center">
                            <input 
                              type="checkbox" 
                              checked={isChecked}
                              onChange={() => toggleSelectRow(row.id)}
                              className="w-4 h-4 rounded border-border bg-secondary text-primary accent-[#10b981] cursor-pointer"
                            />
                          </div>
                        </td>
                        
                        {columns.map((col) => {
                          const val = row[col];
                          return (
                            <td key={col} className={`p-3 ${col === "id" ? "text-muted-foreground" : "text-foreground font-sans"}`}>
                              {typeof val === "boolean" ? (
                                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-mono ${val ? "bg-primary/15 text-primary" : "bg-black/5 dark:bg-black/5 dark:bg-white/5 text-muted-foreground"}`}>
                                  <span className={`w-1 h-1 rounded-full ${val ? "bg-primary" : "bg-muted-foreground"}`} />
                                  {val ? "true" : "false"}
                                </span>
                              ) : typeof val === "object" ? (
                                JSON.stringify(val)
                              ) : (
                                String(val ?? "")
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Explorer Table Grid Footer */}
        <div className="px-6 py-4 border-t border-border bg-card/50 flex items-center justify-between text-xs text-muted-foreground font-mono">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span>Real-time connected</span>
          </div>

          <div className="flex items-center gap-4">
            <span>Rows: {filteredRows.length}</span>
          </div>
        </div>

      </div>

      {/* Right Drawer / Inspector Panel for selected row */}
      {selectedRowId && drawerRow && (
        <aside className="w-full xl:w-80 bg-card flex flex-col z-20 border-l border-border animate-in slide-in-from-right duration-250">
          
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div className="text-left font-mono">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Row details</p>
              <p className="text-sm font-bold text-foreground mt-0.5"># {drawerRow.id}</p>
            </div>
            
            <button 
              onClick={() => setSelectedRowId(null)}
              className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-black/5 dark:bg-black/5 dark:bg-white/5 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
            {columns.map((col) => (
              <div key={col} className="space-y-1.5">
                <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground font-mono">{col}</label>
                <Input 
                  value={typeof drawerRow[col] === "object" ? JSON.stringify(drawerRow[col]) : String(drawerRow[col] ?? "")}
                  onChange={(e) => handleDrawerChange(col, e.target.value)}
                  disabled={col === "id"}
                  className={`h-9 rounded-lg border-border bg-secondary text-xs text-foreground focus:border-primary ${col === "id" ? "cursor-not-allowed text-muted-foreground" : ""}`}
                />
              </div>
            ))}
          </div>

          {/* Action buttons footer inside inspector panel */}
          <div className="p-4 border-t border-border bg-background space-y-2">
            <Button 
              onClick={handleSaveRow}
              disabled={isMutationLoading}
              className="w-full h-9 bg-primary hover:bg-[#0fa472] text-black font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 border-none cursor-pointer"
            >
              {isMutationLoading ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              Save Changes
            </Button>
            
            <Button 
              onClick={confirmDeleteRow}
              disabled={isMutationLoading}
              className="w-full h-9 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-semibold text-xs rounded-lg flex items-center justify-center gap-1.5 border border-rose-500/20 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Row
            </Button>
          </div>

        </aside>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="bg-card border-border text-foreground">
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {deleteMode === "bulk" 
                ? `Are you sure you want to delete ${selectedIds.length} selected row(s)? This action cannot be undone.`
                : deleteMode === "col"
                ? `Are you sure you want to delete column '${colToDelete}'? This action cannot be undone.`
                : "Are you sure you want to delete this row? This action cannot be undone."
              }
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex sm:justify-end gap-2">
            <Button
              onClick={() => setDeleteDialogOpen(false)}
              disabled={isMutationLoading}
              className="bg-transparent border border-border text-foreground hover:bg-black/5 dark:bg-black/5 dark:bg-white/5 hover:text-foreground"
            >
              Cancel
            </Button>
            <Button
              onClick={deleteMode === "bulk" ? handleDeleteSelectedRows : deleteMode === "col" ? handleDeleteCol : handleDeleteRow}
              disabled={isMutationLoading}
              className="bg-rose-500 hover:bg-rose-600 text-foreground border-none flex items-center gap-2"
            >
              {isMutationLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
