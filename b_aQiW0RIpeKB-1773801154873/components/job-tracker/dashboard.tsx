"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Building2, CheckCircle2, Clock, TrendingUp, Calendar, CalendarDays, Wallet } from "lucide-react"
import type { Project, SavedReceipt, RecurringOverhead } from "@/lib/types"

interface DashboardProps {
  projects: Project[]
  savedReceipts: SavedReceipt[]
  recurringOverhead: RecurringOverhead[]
}

export function Dashboard({ projects, savedReceipts, recurringOverhead }: DashboardProps) {
  // Use a fixed reference date for SSR to avoid hydration mismatch
  const [currentDate] = useState(() => new Date(2026, 2, 17)) // Fixed date for initial render

  const totalProjects = projects.length
  const openProjects = projects.filter((p) => p.status === "Open").length
  const closedProjects = projects.filter((p) => p.status === "Closed").length

  // Calculate overhead costs from receipts allocated to "Overhead"
  const currentMonth = currentDate.getMonth()
  const currentYear = currentDate.getFullYear()

  const getOverheadFromReceipts = (receipts: SavedReceipt[], filterFn?: (date: Date) => boolean) => {
    return receipts.reduce((acc, receipt) => {
      const receiptDate = new Date(receipt.receiptDate)
      if (filterFn && !filterFn(receiptDate)) return acc
      
      const overheadLines = receipt.lines.filter((line) => line.allocatedTo === "Overhead")
      const overheadTotal = overheadLines.reduce((sum, line) => sum + line.lineAmount + line.itemTax, 0)
      return acc + overheadTotal
    }, 0)
  }

  const monthlyOverhead = getOverheadFromReceipts(savedReceipts, (date) => 
    date.getMonth() === currentMonth && date.getFullYear() === currentYear
  )

  const yearlyOverhead = getOverheadFromReceipts(savedReceipts, (date) => 
    date.getFullYear() === currentYear
  )

  const totalReceiptOverhead = getOverheadFromReceipts(savedReceipts)

  // Calculate recurring overhead based on active items
  const getMonthlyRecurringAmount = (item: RecurringOverhead) => {
    if (!item.isActive) return 0
    switch (item.frequency) {
      case "Monthly": return item.amount
      case "Quarterly": return item.amount / 3
      case "Yearly": return item.amount / 12
      default: return item.amount
    }
  }

  const monthlyRecurringTotal = recurringOverhead
    .filter(r => r.isActive)
    .reduce((acc, r) => acc + getMonthlyRecurringAmount(r), 0)

  const yearlyRecurringTotal = monthlyRecurringTotal * 12

  // Combine receipt overhead with recurring overhead
  const monthlyOverheadTotal = monthlyOverhead + monthlyRecurringTotal
  const yearlyOverheadTotal = yearlyOverhead + yearlyRecurringTotal
  const totalOverhead = totalReceiptOverhead + (monthlyRecurringTotal * 12) // Approximate total

  // Calculate project profit (excluding Large Renovation)
  const projectProfit = projects.reduce((acc, p) => {
    if (p.type !== "Large Renovation") {
      const cost = p.materials + p.reimbursements + p.labor
      return acc + (p.chargedAmount - cost)
    }
    return acc
  }, 0)

  // Net profit calculations (project profit minus all overhead)
  const monthlyNetProfit = projectProfit - monthlyOverheadTotal
  const yearlyNetProfit = projectProfit - yearlyOverheadTotal
  const totalProfit = projectProfit - totalOverhead

  const avgMargin =
    projects
      .filter((p) => p.type !== "Large Renovation")
      .reduce((acc, p) => {
        const cost = p.materials + p.reimbursements + p.labor
        const margin = ((p.chargedAmount - cost) / p.chargedAmount) * 100
        return acc + margin
      }, 0) /
    (projects.filter((p) => p.type !== "Large Renovation").length || 1)

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value)

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProjects}</div>
            <p className="text-xs text-muted-foreground">Active in system</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Projects</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{openProjects}</div>
            <p className="text-xs text-muted-foreground">Currently in progress</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Closed Projects</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{closedProjects}</div>
            <p className="text-xs text-muted-foreground">Completed this period</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Project Profit</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(projectProfit)}</div>
            <p className="text-xs text-muted-foreground">Before overhead deductions</p>
          </CardContent>
        </Card>
      </div>

      {/* Overhead & Profit Calculator */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">Profit Calculator</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Overhead Summary */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-medium">Overhead Costs</CardTitle>
                <Wallet className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1 py-2 border-b">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">This Month</span>
                  <span className="font-medium text-destructive">{formatCurrency(monthlyOverheadTotal)}</span>
                </div>
                <div className="flex justify-between items-center text-xs text-muted-foreground">
                  <span>Receipts: {formatCurrency(monthlyOverhead)}</span>
                  <span>Recurring: {formatCurrency(monthlyRecurringTotal)}</span>
                </div>
              </div>
              <div className="space-y-1 py-2 border-b">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">This Year</span>
                  <span className="font-medium text-destructive">{formatCurrency(yearlyOverheadTotal)}</span>
                </div>
                <div className="flex justify-between items-center text-xs text-muted-foreground">
                  <span>Receipts: {formatCurrency(yearlyOverhead)}</span>
                  <span>Recurring: {formatCurrency(yearlyRecurringTotal)}</span>
                </div>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-muted-foreground">All Time (estimated)</span>
                <span className="font-medium text-destructive">{formatCurrency(totalOverhead)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Monthly Net Profit */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-medium">Monthly Net Profit</CardTitle>
                <Calendar className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-muted-foreground">Project Profit</span>
                <span className="font-medium">{formatCurrency(projectProfit)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-muted-foreground">Monthly Overhead</span>
                <span className="font-medium text-destructive">-{formatCurrency(monthlyOverheadTotal)}</span>
              </div>
              <div className="flex justify-between items-center py-2 bg-muted/50 rounded-md px-2 -mx-2">
                <span className="text-sm font-medium">Net Profit</span>
                <span className={`text-lg font-bold ${monthlyNetProfit >= 0 ? "text-success" : "text-destructive"}`}>
                  {formatCurrency(monthlyNetProfit)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Yearly Net Profit */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-medium">Yearly Net Profit</CardTitle>
                <CalendarDays className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-muted-foreground">Project Profit</span>
                <span className="font-medium">{formatCurrency(projectProfit)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-muted-foreground">Yearly Overhead</span>
                <span className="font-medium text-destructive">-{formatCurrency(yearlyOverheadTotal)}</span>
              </div>
              <div className="flex justify-between items-center py-2 bg-muted/50 rounded-md px-2 -mx-2">
                <span className="text-sm font-medium">Net Profit</span>
                <span className={`text-lg font-bold ${yearlyNetProfit >= 0 ? "text-success" : "text-destructive"}`}>
                  {formatCurrency(yearlyNetProfit)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Project Cards */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">Projects Overview</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} formatCurrency={formatCurrency} />
          ))}
        </div>
      </div>
    </div>
  )
}

interface ProjectCardProps {
  project: Project
  formatCurrency: (value: number) => string
}

function ProjectCard({ project, formatCurrency }: ProjectCardProps) {
  const totalCost = project.materials + project.reimbursements + project.labor
  const profit = project.chargedAmount - totalCost
  const margin = (profit / project.chargedAmount) * 100

  const isLargeRenovation = project.type === "Large Renovation"

  // For large renovation, calculate total budget and actual from categories
  const totalBudget = isLargeRenovation && project.budgetCategories 
    ? project.budgetCategories.reduce((acc, cat) => acc + cat.budgetAmount, 0) 
    : 0
  const totalActual = isLargeRenovation && project.budgetCategories 
    ? project.budgetCategories.reduce((acc, cat) => acc + cat.actual, 0) 
    : 0
  const budgetRemaining = totalBudget - totalActual
  const budgetPercentUsed = totalBudget > 0 ? (totalActual / totalBudget) * 100 : 0

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-muted/50 pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{project.name}</CardTitle>
            <p className="text-sm text-muted-foreground">{project.id}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge variant={project.status === "Open" ? "default" : "secondary"}>{project.status}</Badge>
            <Badge variant="outline" className="text-xs">
              {project.type}
            </Badge>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">Client: {project.client}</p>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-muted-foreground">Charged:</span>
              <span className="ml-2 font-medium">{formatCurrency(project.chargedAmount)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Materials:</span>
              <span className="ml-2 font-medium">{formatCurrency(project.materials)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Reimbursements:</span>
              <span className="ml-2 font-medium">{formatCurrency(project.reimbursements)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Labor:</span>
              <span className="ml-2 font-medium">{formatCurrency(project.labor)}</span>
            </div>
          </div>

          <div className="border-t pt-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total Cost:</span>
              <span className="font-medium">{formatCurrency(totalCost)}</span>
            </div>
          </div>

          {!isLargeRenovation ? (
            <div className="rounded-lg bg-muted/50 p-3">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-muted-foreground">Profit</p>
                  <p className={`text-lg font-bold ${profit >= 0 ? "text-success" : "text-destructive"}`}>
                    {formatCurrency(profit)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Margin</p>
                  <p className={`text-lg font-bold ${margin >= 20 ? "text-success" : margin >= 10 ? "text-warning" : "text-destructive"}`}>
                    {margin.toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-lg bg-muted/50 p-3">
                <div className="flex justify-between items-center mb-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Budget</p>
                    <p className="text-lg font-bold">{formatCurrency(totalBudget)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Remaining</p>
                    <p className={`text-lg font-bold ${budgetRemaining >= 0 ? "text-success" : "text-destructive"}`}>
                      {formatCurrency(budgetRemaining)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Used</p>
                    <p className={`text-lg font-bold ${budgetPercentUsed <= 80 ? "text-success" : budgetPercentUsed <= 95 ? "text-warning" : "text-destructive"}`}>
                      {budgetPercentUsed.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>

              {project.budgetCategories && (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead className="text-xs">Category</TableHead>
                        <TableHead className="text-xs text-right">Budget</TableHead>
                        <TableHead className="text-xs text-right">Actual</TableHead>
                        <TableHead className="text-xs text-right">Remaining</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {project.budgetCategories.map((cat) => {
                        const remaining = cat.budgetAmount - cat.actual
                        return (
                          <TableRow key={cat.name}>
                            <TableCell className="text-xs font-medium">{cat.name}</TableCell>
                            <TableCell className="text-xs text-right">{formatCurrency(cat.budgetAmount)}</TableCell>
                            <TableCell className="text-xs text-right">{formatCurrency(cat.actual)}</TableCell>
                            <TableCell className={`text-xs text-right font-medium ${remaining >= 0 ? "text-success" : "text-destructive"}`}>
                              {formatCurrency(remaining)}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
