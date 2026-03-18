"use client"

import { useState, useCallback, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import { CalendarIcon, Plus, Trash2, AlertTriangle, CheckCircle2, Clock, Pencil } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import type { Project, Contractor, LaborAllocation, SavedLabor } from "@/lib/types"
import { subCategories } from "@/lib/sample-data" // SubCategory[]

interface LaborProps {
  projects: Project[]
  contractors: Contractor[]
  savedLabor: SavedLabor[]
  onSaveLabor: (labor: SavedLabor) => void
  onUpdateLabor: (labor: SavedLabor) => void
  onDeleteLabor: (id: string) => void
  onUpdateLaborStatus: (id: string, status: SavedLabor["status"], amountPaid: number) => void
}

const createEmptyAllocation = (id: number): LaborAllocation => ({
  id,
  projectId: "",
  subCategory: "",
  hoursAllocated: 0,
  notes: "",
})

export function Labor({ projects, contractors, savedLabor, onSaveLabor, onUpdateLabor, onDeleteLabor, onUpdateLaborStatus }: LaborProps) {
  const [editingLaborId, setEditingLaborId] = useState<string | null>(null)
  const [contractorId, setContractorId] = useState("")
  const [date, setDate] = useState<Date | undefined>(undefined)
  const [startTime, setStartTime] = useState("")
  const [endTime, setEndTime] = useState("")
  const [lunchBreak, setLunchBreak] = useState("")
  const [hourlyRate, setHourlyRate] = useState("")
  const [dailyNotes, setDailyNotes] = useState("")
  const [allocations, setAllocations] = useState<LaborAllocation[]>(() =>
    Array.from({ length: 3 }, (_, i) => createEmptyAllocation(i + 1))
  )

  // Calculate total hours
  const totalHours = useMemo(() => {
    if (!startTime || !endTime) return 0
    const [startHour, startMin] = startTime.split(":").map(Number)
    const [endHour, endMin] = endTime.split(":").map(Number)
    const startMinutes = startHour * 60 + startMin
    const endMinutes = endHour * 60 + endMin
    const lunchMinutes = parseInt(lunchBreak) || 0
    const totalMinutes = endMinutes - startMinutes - lunchMinutes
    return Math.max(0, totalMinutes / 60)
  }, [startTime, endTime, lunchBreak])

  const allocatedTotal = allocations.reduce((acc, a) => acc + (a.hoursAllocated || 0), 0)
  const hoursMatch = Math.abs(totalHours - allocatedTotal) < 0.01

  // Update hourly rate when contractor changes
  const handleContractorChange = (id: string) => {
    setContractorId(id)
    const contractor = contractors.find((c) => c.id === id)
    if (contractor) {
      setHourlyRate(contractor.hourlyRate.toString())
    }
  }

  const updateAllocation = useCallback((id: number, field: keyof LaborAllocation, value: LaborAllocation[keyof LaborAllocation]) => {
    setAllocations((prev) =>
      prev.map((alloc) => (alloc.id === id ? { ...alloc, [field]: value } : alloc))
    )
  }, [])

  const addAllocationRows = () => {
    const maxId = Math.max(...allocations.map((a) => a.id), 0)
    const newAllocations = Array.from({ length: 3 }, (_, i) => createEmptyAllocation(maxId + i + 1))
    setAllocations((prev) => [...prev, ...newAllocations])
  }

  const deleteAllocation = (id: number) => {
    if (allocations.length > 1) {
      setAllocations((prev) => prev.filter((alloc) => alloc.id !== id))
    }
  }

  const clearForm = () => {
    setEditingLaborId(null)
    setContractorId("")
    setDate(undefined)
    setStartTime("")
    setEndTime("")
    setLunchBreak("")
    setHourlyRate("")
    setDailyNotes("")
    setAllocations(Array.from({ length: 3 }, (_, i) => createEmptyAllocation(i + 1)))
  }

  const loadLaborForEditing = (labor: SavedLabor) => {
    setEditingLaborId(labor.id)
    setContractorId(labor.contractorId)
    setDate(new Date(labor.date))
    setStartTime(labor.startTime)
    setEndTime(labor.endTime)
    setLunchBreak(labor.lunchBreak.toString())
    setHourlyRate(labor.hourlyRate.toString())
    setDailyNotes(labor.dailyNotes)
    // Load allocations with proper IDs
    const loadedAllocations = labor.allocations.map((alloc, index) => ({
      ...alloc,
      id: index + 1,
    }))
    const maxId = loadedAllocations.length
    const emptyAllocations = Array.from({ length: Math.max(0, 3 - loadedAllocations.length) }, (_, i) => createEmptyAllocation(maxId + i + 1))
    setAllocations([...loadedAllocations, ...emptyAllocations])
  }

  const saveLabor = () => {
    if (!contractorId || !date || !startTime || !endTime || !hourlyRate) {
      alert("Please fill in all required fields")
      return
    }

    const validAllocations = allocations.filter((a) => a.projectId && a.hoursAllocated > 0)
    if (validAllocations.length === 0) {
      alert("Please add at least one allocation")
      return
    }

    if (!hoursMatch) {
      const proceed = confirm("Allocated hours don't match total hours. Save anyway?")
      if (!proceed) return
    }

    // When editing, preserve the existing status and amountPaid
    const existingLabor = editingLaborId ? savedLabor.find(l => l.id === editingLaborId) : null
    
    const laborData: SavedLabor = {
      id: editingLaborId || `LBR-${Date.now()}`,
      contractorId,
      date,
      startTime,
      endTime,
      lunchBreak: parseInt(lunchBreak) || 0,
      totalHours,
      hourlyRate: parseFloat(hourlyRate),
      dailyNotes,
      allocations: validAllocations,
      status: existingLabor?.status || "Unpaid",
      amountPaid: existingLabor?.amountPaid || 0,
      savedAt: new Date(),
    }

    if (editingLaborId) {
      onUpdateLabor(laborData)
    } else {
      onSaveLabor(laborData)
    }
    clearForm()
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value)

  const getContractorName = (id: string) => contractors.find((c) => c.id === id)?.name || "Unknown"
  const getProjectName = (id: string) => projects.find((p) => p.id === id)?.name || "Unknown"

  const unpaidLabor = savedLabor.filter((l) => l.status === "Unpaid" || l.status === "Partial")
  const paidLabor = savedLabor.filter((l) => l.status === "Paid")

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{editingLaborId ? "Edit Labor Entry" : "Daily Labor Entry"}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
            <div className="space-y-2">
              <Label>Contractor Name</Label>
              <Select value={contractorId} onValueChange={handleContractorChange}>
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
              <Label>Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time</Label>
              <Input id="startTime" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime">End Time</Label>
              <Input id="endTime" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lunchBreak">Lunch Break (min)</Label>
              <Input
                id="lunchBreak"
                type="number"
                value={lunchBreak}
                onChange={(e) => setLunchBreak(e.target.value)}
                placeholder="30"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hourlyRate">Hourly Rate</Label>
              <Input
                id="hourlyRate"
                type="number"
                step="0.01"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-lg bg-muted/50 p-4">
              <div className="text-sm text-muted-foreground">Total Hours (Calculated)</div>
              <div className="text-2xl font-bold">{totalHours.toFixed(2)} hrs</div>
              {hourlyRate && (
                <div className="text-sm text-muted-foreground mt-1">
                  Earnings: {formatCurrency(totalHours * parseFloat(hourlyRate))}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="dailyNotes">Daily Notes</Label>
              <Textarea
                id="dailyNotes"
                value={dailyNotes}
                onChange={(e) => setDailyNotes(e.target.value)}
                placeholder="Notes about the day's work..."
                rows={3}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Hour Allocation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead className="w-48">Project</TableHead>
                  <TableHead className="w-40">Sub Category</TableHead>
                  <TableHead className="w-32">Hours Allocated</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allocations.map((alloc, index) => (
                  <TableRow key={alloc.id}>
                    <TableCell className="font-medium">{index + 1}</TableCell>
                    <TableCell>
                      <Select value={alloc.projectId} onValueChange={(v) => updateAllocation(alloc.id, "projectId", v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select project" />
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
                      <Select value={alloc.subCategory} onValueChange={(v) => updateAllocation(alloc.id, "subCategory", v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {subCategories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.name}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.25"
                        value={alloc.hoursAllocated || ""}
                        onChange={(e) => updateAllocation(alloc.id, "hoursAllocated", parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        value={alloc.notes}
                        onChange={(e) => updateAllocation(alloc.id, "notes", e.target.value)}
                        placeholder="Notes"
                      />
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => deleteAllocation(alloc.id)} disabled={allocations.length <= 1}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="text-sm">
                <span className="text-muted-foreground">Allocated Total:</span>
                <span className={cn("ml-2 font-bold", hoursMatch ? "text-success" : "text-destructive")}>
                  {allocatedTotal.toFixed(2)} hrs
                </span>
              </div>
              {!hoursMatch && totalHours > 0 && (
                <div className="flex items-center gap-1 text-warning text-sm">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Hours don{"'"}t match calculated total</span>
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={addAllocationRows}>
                <Plus className="mr-2 h-4 w-4" />
                Add 3 Allocation Rows
              </Button>
              <Button onClick={saveLabor}>{editingLaborId ? "Update Labor Entry" : "Save Daily Labor"}</Button>
              <Button variant="secondary" onClick={clearForm}>
                Clear Form
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contractor Payment Center */}
      <Card>
        <CardHeader>
          <CardTitle>Contractor Payment Center</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Unpaid / Partial */}
          <div>
            <h3 className="text-lg font-medium mb-3 flex items-center gap-2">
              <Clock className="h-5 w-5 text-warning" />
              Unpaid / Partial
            </h3>
            {unpaidLabor.length === 0 ? (
              <p className="text-muted-foreground text-sm">No unpaid labor entries</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Contractor</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Hours</TableHead>
                      <TableHead>Rate</TableHead>
                      <TableHead className="text-right">Total Due</TableHead>
                      <TableHead className="text-right">Paid</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {unpaidLabor.map((labor) => {
                      const totalDue = labor.totalHours * labor.hourlyRate
                      const remaining = totalDue - labor.amountPaid
                      return (
                        <TableRow key={labor.id}>
                          <TableCell className="font-medium">{labor.id}</TableCell>
                          <TableCell>{getContractorName(labor.contractorId)}</TableCell>
                          <TableCell>{format(new Date(labor.date), "MMM d, yyyy")}</TableCell>
                          <TableCell>{labor.totalHours.toFixed(2)}</TableCell>
                          <TableCell>{formatCurrency(labor.hourlyRate)}</TableCell>
                          <TableCell className="text-right font-medium">{formatCurrency(totalDue)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(labor.amountPaid)}</TableCell>
                          <TableCell>
                            <Badge variant={labor.status === "Unpaid" ? "destructive" : "secondary"}>
                              {labor.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                onClick={() => onUpdateLaborStatus(labor.id, "Paid", totalDue)}
                              >
                                Mark Paid
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => loadLaborForEditing(labor)}>
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => onDeleteLabor(labor.id)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>

          {/* Paid */}
          <div>
            <h3 className="text-lg font-medium mb-3 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-success" />
              Paid
            </h3>
            {paidLabor.length === 0 ? (
              <p className="text-muted-foreground text-sm">No paid labor entries</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Contractor</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Hours</TableHead>
                      <TableHead>Rate</TableHead>
                      <TableHead className="text-right">Amount Paid</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-24">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paidLabor.map((labor) => (
                      <TableRow key={labor.id}>
                        <TableCell className="font-medium">{labor.id}</TableCell>
                        <TableCell>{getContractorName(labor.contractorId)}</TableCell>
                        <TableCell>{format(new Date(labor.date), "MMM d, yyyy")}</TableCell>
                        <TableCell>{labor.totalHours.toFixed(2)}</TableCell>
                        <TableCell>{formatCurrency(labor.hourlyRate)}</TableCell>
                        <TableCell className="text-right font-medium">{formatCurrency(labor.amountPaid)}</TableCell>
                        <TableCell>
                          <Badge className="bg-success text-success-foreground">Paid</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={() => loadLaborForEditing(labor)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => onDeleteLabor(labor.id)}>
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
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
