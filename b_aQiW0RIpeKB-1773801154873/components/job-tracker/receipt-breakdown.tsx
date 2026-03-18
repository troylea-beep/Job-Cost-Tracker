"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Plus, Trash2, Pencil, Calculator } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import type { Project, OverheadCategory, PaymentMethod, SubCategory, TaxLine, ReceiptLine, SavedReceipt } from "@/lib/types"

interface ReceiptBreakdownProps {
  projects: Project[]
  overheadCategories: OverheadCategory[]
  paymentMethods: PaymentMethod[]
  subCategories: SubCategory[]
  taxLines: TaxLine[]
  savedReceipts: SavedReceipt[]
  onSaveReceipt: (receipt: SavedReceipt) => void
  onUpdateReceipt: (receipt: SavedReceipt) => void
  onDeleteReceipt: (id: string) => void
}

const createEmptyLine = (id: number): ReceiptLine => ({
  id,
  description: "",
  lineAmount: 0,
  itemTax: 0,
  allocatedTo: "",
  projectId: "",
  subCategory: "",
  overheadCategory: "",
  taxLine: "",
  notes: "",
})

export function ReceiptBreakdown({ projects, overheadCategories, paymentMethods, subCategories, taxLines, savedReceipts, onSaveReceipt, onUpdateReceipt, onDeleteReceipt }: ReceiptBreakdownProps) {
  const [editingReceiptId, setEditingReceiptId] = useState<string | null>(null)
  const [vendor, setVendor] = useState("")
  const [receiptNumber, setReceiptNumber] = useState("")
  const [receiptDate, setReceiptDate] = useState<Date | undefined>(undefined)
  const [paymentMethod, setPaymentMethod] = useState("")
  const [totalReceiptAmount, setTotalReceiptAmount] = useState("")
  const [lines, setLines] = useState<ReceiptLine[]>(() => 
    Array.from({ length: 5 }, (_, i) => createEmptyLine(i + 1))
  )

  const lineAmountsTotal = lines.reduce((acc, line) => acc + (line.lineAmount || 0), 0)
  const lineTaxTotal = lines.reduce((acc, line) => acc + (line.itemTax || 0), 0)
  const linesTotal = lineAmountsTotal + lineTaxTotal
  const receiptTotal = parseFloat(totalReceiptAmount) || 0
  const difference = receiptTotal - linesTotal

  // Auto-calculate tax: distribute the difference proportionally across lines with amounts
  const autoCalculateTax = () => {
    if (receiptTotal <= 0 || lineAmountsTotal <= 0) {
      alert("Please enter the total receipt amount and at least one line amount first")
      return
    }

    // Calculate total tax to distribute (receipt total - sum of line amounts)
    const totalTaxToDistribute = receiptTotal - lineAmountsTotal
    
    if (totalTaxToDistribute < 0) {
      alert("Line amounts exceed the receipt total. Please check your entries.")
      return
    }

    // Distribute tax proportionally based on line amounts
    setLines((prev) => {
      const linesWithAmounts = prev.filter((line) => line.lineAmount > 0)
      const totalLineAmounts = linesWithAmounts.reduce((acc, line) => acc + line.lineAmount, 0)
      
      let remainingTax = totalTaxToDistribute
      let processedCount = 0
      
      return prev.map((line) => {
        if (line.lineAmount > 0) {
          processedCount++
          // For the last line with amount, use remaining tax to avoid rounding issues
          if (processedCount === linesWithAmounts.length) {
            return { ...line, itemTax: Math.round(remainingTax * 100) / 100 }
          }
          // Calculate proportional tax for this line
          const proportion = line.lineAmount / totalLineAmounts
          const lineTax = Math.round(totalTaxToDistribute * proportion * 100) / 100
          remainingTax -= lineTax
          return { ...line, itemTax: lineTax }
        }
        return { ...line, itemTax: 0 }
      })
    })
  }

  const updateLine = useCallback((id: number, field: keyof ReceiptLine, value: ReceiptLine[keyof ReceiptLine]) => {
    setLines((prev) =>
      prev.map((line) => {
        if (line.id === id) {
          const updated = { ...line, [field]: value }
          // Clear opposite field when allocatedTo changes
          if (field === "allocatedTo") {
            if (value === "Project") {
              updated.overheadCategory = ""
            } else if (value === "Overhead") {
              updated.projectId = ""
              updated.subCategory = ""
            }
          }
          return updated
        }
        return line
      })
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
    setEditingReceiptId(null)
    setVendor("")
    setReceiptNumber("")
    setReceiptDate(undefined)
    setPaymentMethod("")
    setTotalReceiptAmount("")
    setLines(Array.from({ length: 5 }, (_, i) => createEmptyLine(i + 1)))
  }

  const loadReceiptForEditing = (receipt: SavedReceipt) => {
    setEditingReceiptId(receipt.id)
    setVendor(receipt.vendor)
    setReceiptNumber(receipt.receiptNumber)
    setReceiptDate(new Date(receipt.receiptDate))
    setPaymentMethod(receipt.paymentMethod)
    setTotalReceiptAmount(receipt.totalAmount.toString())
    // Ensure lines have sequential IDs starting from 1
    const loadedLines = receipt.lines.map((line, index) => ({ ...line, id: index + 1 }))
    // Add empty rows if fewer than 5 lines
    const maxId = loadedLines.length
    const emptyLines = Array.from({ length: Math.max(0, 5 - loadedLines.length) }, (_, i) => createEmptyLine(maxId + i + 1))
    setLines([...loadedLines, ...emptyLines])
  }

  const saveReceipt = () => {
    if (!vendor || !receiptNumber || !receiptDate || !totalReceiptAmount) {
      alert("Please fill in all required fields")
      return
    }

    const validLines = lines.filter((line) => line.description && line.lineAmount > 0)
    if (validLines.length === 0) {
      alert("Please add at least one line item")
      return
    }

    const receiptData: SavedReceipt = {
      id: editingReceiptId || `RCP-${Date.now()}`,
      vendor,
      receiptNumber,
      receiptDate,
      paymentMethod,
      totalAmount: receiptTotal,
      lines: validLines,
      savedAt: new Date(),
    }

    if (editingReceiptId) {
      onUpdateReceipt(receiptData)
    } else {
      onSaveReceipt(receiptData)
    }
    clearForm()
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{editingReceiptId ? "Edit Receipt" : "Receipt Information"}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-2">
              <Label htmlFor="vendor">Vendor</Label>
              <Input
                id="vendor"
                value={vendor}
                onChange={(e) => setVendor(e.target.value)}
                placeholder="Enter vendor name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="receiptNumber">Receipt Number</Label>
              <Input
                id="receiptNumber"
                value={receiptNumber}
                onChange={(e) => setReceiptNumber(e.target.value)}
                placeholder="Enter receipt #"
              />
            </div>
            <div className="space-y-2">
              <Label>Receipt Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !receiptDate && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {receiptDate ? format(receiptDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={receiptDate} onSelect={setReceiptDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Payment Method</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger>
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  {paymentMethods.map((method) => (
                    <SelectItem key={method.id} value={method.name}>
                      {method.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="totalAmount">Total Receipt Amount</Label>
              <Input
                id="totalAmount"
                type="number"
                step="0.01"
                value={totalReceiptAmount}
                onChange={(e) => setTotalReceiptAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Line Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead className="min-w-[150px]">Item Description</TableHead>
                  <TableHead className="w-28">Line Amount</TableHead>
                  <TableHead className="w-24">Item Tax</TableHead>
                  <TableHead className="w-28">Allocated To</TableHead>
                  <TableHead className="w-36">Project</TableHead>
                  <TableHead className="w-32">Sub Category</TableHead>
                  <TableHead className="w-36">Overhead Category</TableHead>
                  <TableHead className="w-28">Tax Line</TableHead>
                  <TableHead className="min-w-[100px]">Notes</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lines.map((line, index) => (
                  <TableRow key={line.id}>
                    <TableCell className="font-medium">{index + 1}</TableCell>
                    <TableCell>
                      <Input
                        value={line.description}
                        onChange={(e) => updateLine(line.id, "description", e.target.value)}
                        placeholder="Description"
                        className="min-w-[150px]"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.01"
                        value={line.lineAmount || ""}
                        onChange={(e) => updateLine(line.id, "lineAmount", parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.01"
                        value={line.itemTax || ""}
                        onChange={(e) => updateLine(line.id, "itemTax", parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                      />
                    </TableCell>
                    <TableCell>
                      <Select value={line.allocatedTo} onValueChange={(v) => updateLine(line.id, "allocatedTo", v as ReceiptLine["allocatedTo"])}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Project">Project</SelectItem>
                          <SelectItem value="Overhead">Overhead</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={line.projectId}
                        onValueChange={(v) => updateLine(line.id, "projectId", v)}
                        disabled={line.allocatedTo !== "Project"}
                      >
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
                      <Select
                        value={line.subCategory}
                        onValueChange={(v) => updateLine(line.id, "subCategory", v)}
                        disabled={line.allocatedTo !== "Project"}
                      >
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
                      <Select
                        value={line.overheadCategory}
                        onValueChange={(v) => updateLine(line.id, "overheadCategory", v)}
                        disabled={line.allocatedTo !== "Overhead"}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {overheadCategories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Select value={line.taxLine} onValueChange={(v) => updateLine(line.id, "taxLine", v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {taxLines.map((tl) => (
                            <SelectItem key={tl.id} value={tl.name}>
                              {tl.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
                  <TableCell colSpan={2} className="text-right">
                    Totals:
                  </TableCell>
                  <TableCell colSpan={2}>{formatCurrency(linesTotal)}</TableCell>
                  <TableCell colSpan={3} className="text-right">
                    Receipt Total:
                  </TableCell>
                  <TableCell>{formatCurrency(receiptTotal)}</TableCell>
                  <TableCell className="text-right">Difference:</TableCell>
                  <TableCell
                    colSpan={2}
                    className={cn("font-bold", difference === 0 ? "text-success" : "text-destructive")}
                  >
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
            <Button variant="outline" onClick={autoCalculateTax} disabled={lineAmountsTotal <= 0 || receiptTotal <= 0}>
              <Calculator className="mr-2 h-4 w-4" />
              Auto-Calculate Tax
            </Button>
            <Button onClick={saveReceipt}>{editingReceiptId ? "Update Receipt" : "Save Receipt Breakdown"}</Button>
            <Button variant="secondary" onClick={clearForm}>
              Clear
            </Button>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Tip: Enter line amounts without tax, then click "Auto-Calculate Tax" to distribute the tax proportionally based on the receipt total.
          </p>
        </CardContent>
      </Card>

      {/* Saved Receipts */}
      <Card>
        <CardHeader>
          <CardTitle>Saved Receipts</CardTitle>
        </CardHeader>
        <CardContent>
          {savedReceipts.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No saved receipts yet</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Receipt #</TableHead>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Payment Method</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Lines</TableHead>
                    <TableHead>Saved At</TableHead>
                    <TableHead className="w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {savedReceipts.map((receipt) => (
                    <TableRow key={receipt.id}>
                      <TableCell className="font-medium">{receipt.receiptNumber}</TableCell>
                      <TableCell>{receipt.vendor}</TableCell>
                      <TableCell>{format(new Date(receipt.receiptDate), "MMM d, yyyy")}</TableCell>
                      <TableCell>{receipt.paymentMethod}</TableCell>
                      <TableCell className="text-right">{formatCurrency(receipt.totalAmount)}</TableCell>
                      <TableCell className="text-right">{receipt.lines.length}</TableCell>
                      <TableCell>{format(new Date(receipt.savedAt), "MMM d, yyyy HH:mm")}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => loadReceiptForEditing(receipt)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => onDeleteReceipt(receipt.id)}>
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
