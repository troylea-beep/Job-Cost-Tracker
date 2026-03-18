"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Pencil, Trash2, CalendarIcon, RotateCcw } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Textarea } from "@/components/ui/textarea"
import { format } from "date-fns"
import type { Project, Contractor, OverheadCategory, PaymentMethod, SubCategory, TaxLine, RecurringOverhead, BudgetCategory } from "@/lib/types"

interface ManageProjectsProps {
  projects: Project[]
  subCategories: SubCategory[]
  onAddProject: (project: Project) => void
  onUpdateProject: (project: Project) => void
  onDeleteProject: (id: string) => void
}

export function ManageProjects({ projects, subCategories, onAddProject, onUpdateProject, onDeleteProject }: ManageProjectsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [formData, setFormData] = useState<Partial<Project>>({
    name: "",
    client: "",
    status: "Open",
    type: "Small Job",
    chargedAmount: 0,
    materials: 0,
    reimbursements: 0,
    labor: 0,
    budgetCategories: [],
  })
  const [budgetCategories, setBudgetCategories] = useState<BudgetCategory[]>([])

  const resetForm = () => {
    setFormData({
      name: "",
      client: "",
      status: "Open",
      type: "Small Job",
      chargedAmount: 0,
      materials: 0,
      reimbursements: 0,
      labor: 0,
      budgetCategories: [],
    })
    setBudgetCategories([])
    setEditingProject(null)
  }

  const handleEdit = (project: Project) => {
    setEditingProject(project)
    setFormData(project)
    setBudgetCategories(project.budgetCategories || [])
    setIsOpen(true)
  }

  const addBudgetCategory = (subCategoryName: string) => {
    if (budgetCategories.some(bc => bc.name === subCategoryName)) {
      alert("This category is already added")
      return
    }
    setBudgetCategories(prev => [...prev, { name: subCategoryName, budgetAmount: 0, actual: 0 }])
  }

  const updateBudgetAmount = (name: string, amount: number) => {
    setBudgetCategories(prev => prev.map(bc => bc.name === name ? { ...bc, budgetAmount: amount } : bc))
  }

  const removeBudgetCategory = (name: string) => {
    setBudgetCategories(prev => prev.filter(bc => bc.name !== name))
  }

  const handleSubmit = () => {
    if (!formData.name || !formData.client) {
      alert("Please fill in required fields")
      return
    }

    const projectData = {
      ...formData,
      budgetCategories: formData.type === "Large Renovation" ? budgetCategories : undefined,
    }

    if (editingProject) {
      onUpdateProject({ ...editingProject, ...projectData } as Project)
    } else {
      const newProject: Project = {
        id: `PRJ-${Date.now().toString().slice(-6)}`,
        name: formData.name!,
        client: formData.client!,
        status: formData.status as Project["status"],
        type: formData.type as Project["type"],
        chargedAmount: formData.chargedAmount || 0,
        materials: formData.materials || 0,
        reimbursements: formData.reimbursements || 0,
        labor: formData.labor || 0,
        budgetCategories: formData.type === "Large Renovation" ? budgetCategories : undefined,
      }
      onAddProject(newProject)
    }

    setIsOpen(false)
    resetForm()
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Projects</CardTitle>
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Project
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingProject ? "Edit Project" : "Add New Project"}</DialogTitle>
              <DialogDescription>
                {editingProject ? "Update the project details below." : "Fill in the details to create a new project."}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Project Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="client">Client</Label>
                <Input
                  id="client"
                  value={formData.client}
                  onChange={(e) => setFormData((prev) => ({ ...prev, client: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(v) => setFormData((prev) => ({ ...prev, status: v as Project["status"] }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Open">Open</SelectItem>
                      <SelectItem value="Closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(v) => setFormData((prev) => ({ ...prev, type: v as Project["type"] }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Small Job">Small Job</SelectItem>
                      <SelectItem value="Medium Project">Medium Project</SelectItem>
                      <SelectItem value="Large Renovation">Large Renovation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="chargedAmount">Charged Amount</Label>
                <Input
                  id="chargedAmount"
                  type="number"
                  value={formData.chargedAmount}
                  onChange={(e) => setFormData((prev) => ({ ...prev, chargedAmount: parseFloat(e.target.value) || 0 }))}
                />
              </div>
              {formData.type === "Large Renovation" && (
                <div className="grid gap-3 border-t pt-4">
                  <Label>Budget by Sub-Category</Label>
                  <div className="flex gap-2">
                    <Select onValueChange={(v) => addBudgetCategory(v)}>
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Add a sub-category budget" />
                      </SelectTrigger>
                      <SelectContent>
                        {subCategories
                          .filter(sc => !budgetCategories.some(bc => bc.name === sc.name))
                          .map((sc) => (
                            <SelectItem key={sc.id} value={sc.name}>{sc.name}</SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {budgetCategories.length > 0 && (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {budgetCategories.map((bc) => (
                        <div key={bc.name} className="flex items-center gap-2 bg-muted/50 p-2 rounded-md">
                          <span className="flex-1 text-sm font-medium">{bc.name}</span>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="Budget"
                            className="w-28"
                            value={bc.budgetAmount || ""}
                            onChange={(e) => updateBudgetAmount(bc.name, parseFloat(e.target.value) || 0)}
                          />
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeBudgetCategory(bc.name)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                      <div className="flex justify-between text-sm pt-2 border-t">
                        <span className="font-medium">Total Budget:</span>
                        <span className="font-bold">{formatCurrency(budgetCategories.reduce((sum, bc) => sum + bc.budgetAmount, 0))}</span>
                      </div>
                    </div>
                  )}
                  {budgetCategories.length === 0 && (
                    <p className="text-sm text-muted-foreground">Select sub-categories to add budget allocations for this large renovation project.</p>
                  )}
                </div>
              )}
              <Button onClick={handleSubmit}>
                {editingProject ? "Update Project" : "Add Project"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Charged</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((project) => (
                <TableRow key={project.id}>
                  <TableCell className="font-medium">{project.id}</TableCell>
                  <TableCell>{project.name}</TableCell>
                  <TableCell>{project.client}</TableCell>
                  <TableCell>
                    <Badge variant={project.status === "Open" ? "default" : "secondary"}>{project.status}</Badge>
                  </TableCell>
                  <TableCell>{project.type}</TableCell>
                  <TableCell className="text-right">{formatCurrency(project.chargedAmount)}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(project)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => onDeleteProject(project.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}

interface ManageContractorsProps {
  contractors: Contractor[]
  onAddContractor: (contractor: Contractor) => void
  onUpdateContractor: (contractor: Contractor) => void
  onDeleteContractor: (id: string) => void
}

export function ManageContractors({ contractors, onAddContractor, onUpdateContractor, onDeleteContractor }: ManageContractorsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [editingContractor, setEditingContractor] = useState<Contractor | null>(null)
  const [name, setName] = useState("")
  const [hourlyRate, setHourlyRate] = useState("")

  const resetForm = () => {
    setName("")
    setHourlyRate("")
    setEditingContractor(null)
  }

  const handleEdit = (contractor: Contractor) => {
    setEditingContractor(contractor)
    setName(contractor.name)
    setHourlyRate(contractor.hourlyRate.toString())
    setIsOpen(true)
  }

  const handleSubmit = () => {
    if (!name || !hourlyRate) {
      alert("Please fill in all fields")
      return
    }

    if (editingContractor) {
      onUpdateContractor({ ...editingContractor, name, hourlyRate: parseFloat(hourlyRate) })
    } else {
      onAddContractor({
        id: `CON-${Date.now().toString().slice(-6)}`,
        name,
        hourlyRate: parseFloat(hourlyRate),
      })
    }

    setIsOpen(false)
    resetForm()
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Contractors</CardTitle>
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Contractor
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingContractor ? "Edit Contractor" : "Add New Contractor"}</DialogTitle>
              <DialogDescription>
                {editingContractor ? "Update the contractor details below." : "Fill in the details to add a new contractor."}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="contractorName">Name</Label>
                <Input id="contractorName" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="contractorRate">Hourly Rate</Label>
                <Input
                  id="contractorRate"
                  type="number"
                  step="0.01"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(e.target.value)}
                />
              </div>
              <Button onClick={handleSubmit}>
                {editingContractor ? "Update Contractor" : "Add Contractor"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="text-right">Hourly Rate</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {contractors.map((contractor) => (
              <TableRow key={contractor.id}>
                <TableCell className="font-medium">{contractor.id}</TableCell>
                <TableCell>{contractor.name}</TableCell>
                <TableCell className="text-right">{formatCurrency(contractor.hourlyRate)}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(contractor)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => onDeleteContractor(contractor.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

interface ManageOverheadProps {
  categories: OverheadCategory[]
  onAddCategory: (category: OverheadCategory) => void
  onUpdateCategory: (category: OverheadCategory) => void
  onDeleteCategory: (id: string) => void
  recurringOverhead: RecurringOverhead[]
  onAddRecurringOverhead: (item: RecurringOverhead) => void
  onUpdateRecurringOverhead: (item: RecurringOverhead) => void
  onDeleteRecurringOverhead: (id: string) => void
}

export function ManageOverhead({ 
  categories, 
  onAddCategory, 
  onUpdateCategory, 
  onDeleteCategory,
  recurringOverhead,
  onAddRecurringOverhead,
  onUpdateRecurringOverhead,
  onDeleteRecurringOverhead,
}: ManageOverheadProps) {
  // Category state
  const [isOpen, setIsOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<OverheadCategory | null>(null)
  const [name, setName] = useState("")

  // Recurring overhead state
  const [isRecurringOpen, setIsRecurringOpen] = useState(false)
  const [editingRecurring, setEditingRecurring] = useState<RecurringOverhead | null>(null)
  const [recurringName, setRecurringName] = useState("")
  const [recurringCategoryId, setRecurringCategoryId] = useState("")
  const [recurringAmount, setRecurringAmount] = useState("")
  const [recurringFrequency, setRecurringFrequency] = useState<RecurringOverhead["frequency"]>("Monthly")
  const [recurringStartDate, setRecurringStartDate] = useState<Date | undefined>(undefined)
  const [recurringNotes, setRecurringNotes] = useState("")
  const [recurringIsActive, setRecurringIsActive] = useState(true)

  const resetForm = () => {
    setName("")
    setEditingCategory(null)
  }

  const resetRecurringForm = () => {
    setRecurringName("")
    setRecurringCategoryId("")
    setRecurringAmount("")
    setRecurringFrequency("Monthly")
    setRecurringStartDate(undefined)
    setRecurringNotes("")
    setRecurringIsActive(true)
    setEditingRecurring(null)
  }

  const handleEdit = (category: OverheadCategory) => {
    setEditingCategory(category)
    setName(category.name)
    setIsOpen(true)
  }

  const handleEditRecurring = (item: RecurringOverhead) => {
    setEditingRecurring(item)
    setRecurringName(item.name)
    setRecurringCategoryId(item.categoryId)
    setRecurringAmount(item.amount.toString())
    setRecurringFrequency(item.frequency)
    setRecurringStartDate(new Date(item.startDate))
    setRecurringNotes(item.notes)
    setRecurringIsActive(item.isActive)
    setIsRecurringOpen(true)
  }

  const handleSubmit = () => {
    if (!name) {
      alert("Please enter a category name")
      return
    }

    if (editingCategory) {
      onUpdateCategory({ ...editingCategory, name })
    } else {
      onAddCategory({
        id: `OH-${Date.now().toString().slice(-6)}`,
        name,
      })
    }

    setIsOpen(false)
    resetForm()
  }

  const handleSubmitRecurring = () => {
    if (!recurringName || !recurringCategoryId || !recurringAmount || !recurringStartDate) {
      alert("Please fill in all required fields")
      return
    }

    const recurringData: RecurringOverhead = {
      id: editingRecurring?.id || `ROH-${Date.now().toString().slice(-6)}`,
      name: recurringName,
      categoryId: recurringCategoryId,
      amount: parseFloat(recurringAmount),
      frequency: recurringFrequency,
      startDate: recurringStartDate,
      notes: recurringNotes,
      isActive: recurringIsActive,
    }

    if (editingRecurring) {
      onUpdateRecurringOverhead(recurringData)
    } else {
      onAddRecurringOverhead(recurringData)
    }

    setIsRecurringOpen(false)
    resetRecurringForm()
  }

  const getCategoryName = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.name || "Unknown"
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value)

  const getMonthlyEquivalent = (item: RecurringOverhead) => {
    switch (item.frequency) {
      case "Monthly":
        return item.amount
      case "Quarterly":
        return item.amount / 3
      case "Yearly":
        return item.amount / 12
      default:
        return item.amount
    }
  }

  const totalMonthlyRecurring = recurringOverhead
    .filter((r) => r.isActive)
    .reduce((acc, r) => acc + getMonthlyEquivalent(r), 0)

  return (
    <div className="space-y-6">
      {/* Overhead Categories Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Overhead Categories</CardTitle>
          <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Category
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingCategory ? "Edit Category" : "Add New Category"}</DialogTitle>
                <DialogDescription>
                  {editingCategory ? "Update the category name below." : "Enter a name for the new overhead category."}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="categoryName">Category Name</Label>
                  <Input id="categoryName" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <Button onClick={handleSubmit}>
                  {editingCategory ? "Update Category" : "Add Category"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="font-medium">{category.id}</TableCell>
                  <TableCell>{category.name}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(category)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => onDeleteCategory(category.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Recurring Overhead Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <RotateCcw className="h-5 w-5" />
              Recurring Overhead Costs
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Monthly equivalent: {formatCurrency(totalMonthlyRecurring)}
            </p>
          </div>
          <Dialog open={isRecurringOpen} onOpenChange={(open) => { setIsRecurringOpen(open); if (!open) resetRecurringForm(); }}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Recurring Cost
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{editingRecurring ? "Edit Recurring Cost" : "Add Recurring Cost"}</DialogTitle>
                <DialogDescription>
                  {editingRecurring 
                    ? "Update the recurring overhead cost details below." 
                    : "Add a recurring cost like insurance, rent, or utilities that will be included in overhead calculations."}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="recurringName">Name</Label>
                  <Input 
                    id="recurringName" 
                    placeholder="e.g., Office Rent, Business Insurance"
                    value={recurringName} 
                    onChange={(e) => setRecurringName(e.target.value)} 
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Category</Label>
                  <Select value={recurringCategoryId} onValueChange={setRecurringCategoryId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="recurringAmount">Amount</Label>
                    <Input 
                      id="recurringAmount" 
                      type="number" 
                      step="0.01"
                      placeholder="0.00"
                      value={recurringAmount} 
                      onChange={(e) => setRecurringAmount(e.target.value)} 
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Frequency</Label>
                    <Select value={recurringFrequency} onValueChange={(v) => setRecurringFrequency(v as RecurringOverhead["frequency"])}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Monthly">Monthly</SelectItem>
                        <SelectItem value="Quarterly">Quarterly</SelectItem>
                        <SelectItem value="Yearly">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label>Start Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {recurringStartDate ? format(recurringStartDate, "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar mode="single" selected={recurringStartDate} onSelect={setRecurringStartDate} />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="recurringNotes">Notes (optional)</Label>
                  <Textarea 
                    id="recurringNotes" 
                    placeholder="Additional details..."
                    value={recurringNotes} 
                    onChange={(e) => setRecurringNotes(e.target.value)} 
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    id="recurringActive" 
                    checked={recurringIsActive}
                    onChange={(e) => setRecurringIsActive(e.target.checked)}
                    className="h-4 w-4 rounded border-input"
                  />
                  <Label htmlFor="recurringActive" className="text-sm font-normal">Active (include in overhead calculations)</Label>
                </div>
                <Button onClick={handleSubmitRecurring}>
                  {editingRecurring ? "Update Recurring Cost" : "Add Recurring Cost"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {recurringOverhead.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No recurring overhead costs added yet. Add costs like insurance, rent, or utilities that recur regularly.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead className="text-right">Monthly Equiv.</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recurringOverhead.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>{getCategoryName(item.categoryId)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.amount)}</TableCell>
                      <TableCell>{item.frequency}</TableCell>
                      <TableCell className="text-right">{formatCurrency(getMonthlyEquivalent(item))}</TableCell>
                      <TableCell>
                        <Badge variant={item.isActive ? "default" : "secondary"}>
                          {item.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => handleEditRecurring(item)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => onDeleteRecurringOverhead(item.id)}>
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

interface ManagePaymentMethodsProps {
  paymentMethods: PaymentMethod[]
  onAddPaymentMethod: (method: PaymentMethod) => void
  onUpdatePaymentMethod: (method: PaymentMethod) => void
  onDeletePaymentMethod: (id: string) => void
}

export function ManagePaymentMethods({ paymentMethods, onAddPaymentMethod, onUpdatePaymentMethod, onDeletePaymentMethod }: ManagePaymentMethodsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null)
  const [name, setName] = useState("")

  const resetForm = () => {
    setName("")
    setEditingMethod(null)
  }

  const handleEdit = (method: PaymentMethod) => {
    setEditingMethod(method)
    setName(method.name)
    setIsOpen(true)
  }

  const handleSubmit = () => {
    if (!name) {
      alert("Please enter a payment method name")
      return
    }

    if (editingMethod) {
      onUpdatePaymentMethod({ ...editingMethod, name })
    } else {
      onAddPaymentMethod({
        id: `PM-${Date.now().toString().slice(-6)}`,
        name,
      })
    }

    setIsOpen(false)
    resetForm()
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Payment Methods</CardTitle>
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Payment Method
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingMethod ? "Edit Payment Method" : "Add New Payment Method"}</DialogTitle>
              <DialogDescription>
                {editingMethod ? "Update the payment method name below." : "Enter a name for the new payment method."}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="methodName">Payment Method Name</Label>
                <Input 
                  id="methodName" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="e.g., Cash, Credit Card, Company Card"
                />
              </div>
              <Button onClick={handleSubmit}>
                {editingMethod ? "Update Payment Method" : "Add Payment Method"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {paymentMethods.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No payment methods added yet. Add methods like Cash, Credit Card, or Company Card.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paymentMethods.map((method) => (
                <TableRow key={method.id}>
                  <TableCell className="font-medium">{method.id}</TableCell>
                  <TableCell>{method.name}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(method)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => onDeletePaymentMethod(method.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}

interface ManageSubCategoriesProps {
  subCategories: SubCategory[]
  onAddSubCategory: (category: SubCategory) => void
  onUpdateSubCategory: (category: SubCategory) => void
  onDeleteSubCategory: (id: string) => void
}

export function ManageSubCategories({ subCategories, onAddSubCategory, onUpdateSubCategory, onDeleteSubCategory }: ManageSubCategoriesProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<SubCategory | null>(null)
  const [name, setName] = useState("")

  const resetForm = () => {
    setName("")
    setEditingCategory(null)
  }

  const handleEdit = (category: SubCategory) => {
    setEditingCategory(category)
    setName(category.name)
    setIsOpen(true)
  }

  const handleSubmit = () => {
    if (!name) {
      alert("Please enter a sub-category name")
      return
    }

    if (editingCategory) {
      onUpdateSubCategory({ ...editingCategory, name })
    } else {
      onAddSubCategory({
        id: `SC-${Date.now().toString().slice(-6)}`,
        name,
      })
    }

    setIsOpen(false)
    resetForm()
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Sub-Categories</CardTitle>
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Sub-Category
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingCategory ? "Edit Sub-Category" : "Add New Sub-Category"}</DialogTitle>
              <DialogDescription>
                {editingCategory ? "Update the sub-category name below." : "Enter a name for the new sub-category."}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="subCategoryName">Sub-Category Name</Label>
                <Input 
                  id="subCategoryName" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="e.g., Framing, Electrical, Plumbing"
                />
              </div>
              <Button onClick={handleSubmit}>
                {editingCategory ? "Update Sub-Category" : "Add Sub-Category"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {subCategories.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No sub-categories added yet. Add categories like Framing, Electrical, or Plumbing.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subCategories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="font-medium">{category.id}</TableCell>
                  <TableCell>{category.name}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(category)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => onDeleteSubCategory(category.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}

interface ManageTaxLinesProps {
  taxLines: TaxLine[]
  onAddTaxLine: (taxLine: TaxLine) => void
  onUpdateTaxLine: (taxLine: TaxLine) => void
  onDeleteTaxLine: (id: string) => void
}

export function ManageTaxLines({ taxLines, onAddTaxLine, onUpdateTaxLine, onDeleteTaxLine }: ManageTaxLinesProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [editingTaxLine, setEditingTaxLine] = useState<TaxLine | null>(null)
  const [name, setName] = useState("")

  const resetForm = () => {
    setName("")
    setEditingTaxLine(null)
  }

  const handleEdit = (taxLine: TaxLine) => {
    setEditingTaxLine(taxLine)
    setName(taxLine.name)
    setIsOpen(true)
  }

  const handleSubmit = () => {
    if (!name) {
      alert("Please enter a tax line name")
      return
    }

    if (editingTaxLine) {
      onUpdateTaxLine({ ...editingTaxLine, name })
    } else {
      onAddTaxLine({
        id: `TL-${Date.now().toString().slice(-6)}`,
        name,
      })
    }

    setIsOpen(false)
    resetForm()
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Tax Lines</CardTitle>
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Tax Line
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingTaxLine ? "Edit Tax Line" : "Add New Tax Line"}</DialogTitle>
              <DialogDescription>
                {editingTaxLine ? "Update the tax line name below." : "Enter a name for the new tax line."}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="taxLineName">Tax Line Name</Label>
                <Input 
                  id="taxLineName" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="e.g., Taxable, Non-Taxable, Tax Exempt"
                />
              </div>
              <Button onClick={handleSubmit}>
                {editingTaxLine ? "Update Tax Line" : "Add Tax Line"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {taxLines.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No tax lines added yet. Add options like Taxable, Non-Taxable, or Tax Exempt.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {taxLines.map((taxLine) => (
                <TableRow key={taxLine.id}>
                  <TableCell className="font-medium">{taxLine.id}</TableCell>
                  <TableCell>{taxLine.name}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(taxLine)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => onDeleteTaxLine(taxLine.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
