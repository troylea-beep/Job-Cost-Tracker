"use client"

import { useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Plus, Trash2, Pencil } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import type { Project, Contractor, ReimbursementLine, SavedReimbursement } from "@/lib/types"
import { reimbursementCategories } from "@/lib/sample-data"

interface ReimbursementProps {
  projects: Project[]
  contractors: Contractor[]
  savedReimbursements: SavedReimbursement[]
  onSaveReimbursement: (reimbursement: SavedReimbursement) => void
  onUpdateReimbursement: (reimbursement: SavedReimbursement) => void
  onDeleteReimbursement: (id: string) => void
}

const createEmptyLine = (id: number): ReimbursementLine => ({
  id,
  date: null,
  projectId: "",
  vendor: "",
  description: "",
  category: "",
  amount: 0,
  notes: "",
})

export function Reimbursement({ projects, contractors, savedReimbursements, onSaveReimbursement, onUpdateReimbursement, onDeleteReimbursement }: ReimbursementProps) {
  const [editingReimbursementId, setEditingReimbursementId] = useState<string | null>(null)
  const [contractorId, setContractorId] = useState("")
  const [dateSubmitted, setDateSubmitted] = useState<Date | undefined>(undefined)
  const [totalReimbursement, setTotalReimbursement] = useState("")
  const [lines, setLines] = useState<ReimbursementLine[]>(() =>
    Array.from({ length: 5 }, (_, i) => createEmptyLine(i + 1))
  )

  const linesTotal = lines.reduce((acc, line) => acc + (line.amount || 0), 0)
  const reimbursementTotal = parseFloat(totalReimbursement) || 0
  const difference = reimbursementTotal - linesTotal

  const updateLine = useCallback((id: number, field: keyof ReimbursementLine, value: ReimbursementLine[keyof ReimbursementLine]) => {
    setLines((prev) =>
      prev.map((line) => (line.id === id ? { ...line, [field]: value } : line))
    )
  }, [])

  const addRows = () => {
    const maxId = Math.max(...lines.map((l) => l.id), 0)
    const newLines = Array.from({ length: 5 }, (_, i) => createEmptyLine(maxId + i + 1))
    setLines((prev) => [...prev, ...newLines])
  }

  const deleteLine = (id: number) => {
    if (lines.length > 1) {
      setLines((prev) => prev.filter((line) => line.id !== id))
    }
  }

  const clearForm = () => {
    setEditingReimbursementId(null)
    setContractorId("")
    setDateSubmitted(undefined)
    setTotalReimbursement("")
    setLines(Array.from({ length: 5 }, (_, i) => createEmptyLine(i + 1)))
  }

  const loadReimbursementForEditing = (reimbursement: SavedReimbursement) => {
    setEditingReimbursementId(reimbursement.id)
    setContractorId(reimbursement.contractorId)
    setDateSubmitted(new Date(reimbursement.dateSubmitted))
    setTotalReimbursement(reimbursement.totalReimbursement.toString())
    // Load lines with proper IDs
    const loadedLines = reimbursement.lines.map((line, index) => ({
      ...line,
      id: index + 1,
      date: line.date ? new Date(line.date) : null
    }))
    const maxId = loadedLines.length
    const emptyLines = Array.from({ length: Math.max(0, 5 - loadedLines.length) }, (_, i) => createEmptyLine(maxId + i + 1))
    setLines([...loadedLines, ...emptyLines])
  }

  const saveReimbursement = () => {
    if (!contractorId || !dateSubmitted || !totalReimbursement) {
      alert("Please fill in all required fields")
      return
    }

    const validLines = lines.filter((line) => line.description && line.amount > 0)
    if (validLines.length === 0) {
      alert("Please add at least one line item")
      return
    }

    const reimbursementData: SavedReimbursement = {
      id: editingReimbursementId || `RMB-${Date.now()}`,
      contractorId,
      dateSubmitted,
      totalReimbursement: reimbursementTotal,
      lines: validLines,
      savedAt: new Date(),
    }

    if (editingReimbursementId) {
      onUpdateReimbursement(reimbursementData)
    } else {
      onSaveReimbursement(reimbursementData)
    }
    clearForm()
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value)

  const getContractorName = (id: string) => contractors.find((c) => c.id === id)?.name || "Unknown"

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{editingReimbursementId ? "Edit Reimbursement" : "Reimbursement Information"}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label>Contractor Name</Label>
              <Select value={contractorId} onValueChange={setContractorId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select contractor" />
                </SelectTrigger>
                <SelectContent>
                  {contractors.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Date Submitted</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !dateSubmitted && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateSubmitted ? format(dateSubmitted, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={dateSubmitted} onSelect={setDateSubmitted} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label htmlFor="totalReimbursement">Total Reimbursement</Label>
              <Input
                id="totalReimbursement"
                type="number"
                step="0.01"
                value={totalReimbursement}
                onChange={(e) => setTotalReimbursement(e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reimbursement Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead className="w-36">Date</TableHead>
                  <TableHead className="w-40">Project</TableHead>
                  <TableHead className="min-w-[120px]">Vendor</TableHead>
                  <TableHead className="min-w-[150px]">Description</TableHead>
                  <TableHead className="w-32">Category</TableHead>
                  <TableHead className="w-28">Amount</TableHead>
                  <TableHead className="min-w-[100px]">Notes</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lines.map((line, index) => (
                  <TableRow key={line.id}>
                    <TableCell className="font-medium">{index + 1}</TableCell>
                    <TableCell>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className={cn("w-full justify-start text-left font-normal", !line.date && "text-muted-foreground")}
                          >
                            <CalendarIcon className="mr-2 h-3 w-3" />
                            {line.date ? format(line.date, "MM/dd") : "Date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={line.date || undefined}
                            onSelect={(date) => updateLine(line.id, "date", date || null)}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </TableCell>
                    <TableCell>
                      <Select value={line.projectId} onValueChange={(v) => updateLine(line.id, "projectId", v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {projects.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Input
                        value={line.vendor}
                        onChange={(e) => updateLine(line.id, "vendor", e.target.value)}
                        placeholder="Vendor"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        value={line.description}
                        onChange={(e) => updateLine(line.id, "description", e.target.value)}
                        placeholder="Description"
                      />
                    </TableCell>
                    <TableCell>
                      <Select value={line.category} onValueChange={(v) => updateLine(line.id, "category", v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {reimbursementCategories.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                              {cat}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.01"
                        value={line.amount || ""}
                        onChange={(e) => updateLine(line.id, "amount", parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        value={line.notes}
                        onChange={(e) => updateLine(line.id, "notes", e.target.value)}
                        placeholder="Notes"
                      />
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => deleteLine(line.id)} disabled={lines.length <= 1}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {/* Totals Row */}
                <TableRow className="bg-muted/50 font-medium">
                  <TableCell colSpan={6} className="text-right">
                    Lines Total:
                  </TableCell>
                  <TableCell>{formatCurrency(linesTotal)}</TableCell>
                  <TableCell className="text-right">Difference:</TableCell>
                  <TableCell className={cn("font-bold", difference === 0 ? "text-success" : "text-destructive")}>
                    {formatCurrency(difference)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="outline" onClick={addRows}>
              <Plus className="mr-2 h-4 w-4" />
              Add 5 More Rows
            </Button>
            <Button onClick={saveReimbursement}>{editingReimbursementId ? "Update Reimbursement" : "Save Reimbursement"}</Button>
            <Button variant="secondary" onClick={clearForm}>
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Saved Reimbursements */}
      <Card>
        <CardHeader>
          <CardTitle>Saved Reimbursements</CardTitle>
        </CardHeader>
        <CardContent>
          {savedReimbursements.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No saved reimbursements yet</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Contractor</TableHead>
                    <TableHead>Date Submitted</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Lines</TableHead>
                    <TableHead>Saved At</TableHead>
                    <TableHead className="w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {savedReimbursements.map((reimbursement) => (
                    <TableRow key={reimbursement.id}>
                      <TableCell className="font-medium">{reimbursement.id}</TableCell>
                      <TableCell>{getContractorName(reimbursement.contractorId)}</TableCell>
                      <TableCell>{format(new Date(reimbursement.dateSubmitted), "MMM d, yyyy")}</TableCell>
                      <TableCell className="text-right">{formatCurrency(reimbursement.totalReimbursement)}</TableCell>
                      <TableCell className="text-right">{reimbursement.lines.length}</TableCell>
                      <TableCell>{format(new Date(reimbursement.savedAt), "MMM d, yyyy HH:mm")}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => loadReimbursementForEditing(reimbursement)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => onDeleteReimbursement(reimbursement.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
