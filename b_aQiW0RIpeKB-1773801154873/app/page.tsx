"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Spinner } from "@/components/ui/spinner"
import { LayoutDashboard, Receipt, HandCoins, Clock, ChevronDown, Building2, Users, Wallet, CreditCard, Tag, FileText } from "lucide-react"
import { Dashboard } from "@/components/job-tracker/dashboard"
import { ReceiptBreakdown } from "@/components/job-tracker/receipt-breakdown"
import { Reimbursement } from "@/components/job-tracker/reimbursement"
import { Labor } from "@/components/job-tracker/labor"
import { ManageProjects, ManageContractors, ManageOverhead, ManagePaymentMethods, ManageSubCategories, ManageTaxLines } from "@/components/job-tracker/manage-views"
import type { Project, Contractor, OverheadCategory, PaymentMethod, SubCategory, TaxLine, RecurringOverhead, SavedReceipt, SavedReimbursement, SavedLabor } from "@/lib/types"
import {
  sampleProjects,
  sampleContractors,
  overheadCategories as initialOverheadCategories,
  paymentMethods as initialPaymentMethods,
  subCategories as initialSubCategories,
  taxLines as initialTaxLines,
  initialRecurringOverhead,
  initialSavedReceipts,
  initialSavedReimbursements,
  initialSavedLabor,
} from "@/lib/sample-data"

type Tab = "dashboard" | "receipts" | "reimbursement" | "labor" | "projects" | "contractors" | "overhead" | "payment-methods" | "sub-categories" | "tax-lines"

export default function JobCostTracker() {
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<Tab>("dashboard")

  // Data state
  const [projects, setProjects] = useState<Project[]>([])
  const [contractors, setContractors] = useState<Contractor[]>([])
  const [overheadCategories, setOverheadCategories] = useState<OverheadCategory[]>([])
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [subCategories, setSubCategories] = useState<SubCategory[]>([])
  const [taxLines, setTaxLines] = useState<TaxLine[]>([])
  const [recurringOverhead, setRecurringOverhead] = useState<RecurringOverhead[]>([])
  const [savedReceipts, setSavedReceipts] = useState<SavedReceipt[]>([])
  const [savedReimbursements, setSavedReimbursements] = useState<SavedReimbursement[]>([])
  const [savedLabor, setSavedLabor] = useState<SavedLabor[]>([])

  // Simulate data loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setProjects(sampleProjects)
      setContractors(sampleContractors)
      setOverheadCategories(initialOverheadCategories)
      setPaymentMethods(initialPaymentMethods)
      setSubCategories(initialSubCategories)
      setTaxLines(initialTaxLines)
      setRecurringOverhead(initialRecurringOverhead)
      setSavedReceipts(initialSavedReceipts)
      setSavedReimbursements(initialSavedReimbursements)
      setSavedLabor(initialSavedLabor)
      setIsLoading(false)
    }, 800)
    return () => clearTimeout(timer)
  }, [])

  // Project handlers
  const handleAddProject = (project: Project) => {
    setProjects((prev) => [...prev, project])
  }
  const handleUpdateProject = (project: Project) => {
    setProjects((prev) => prev.map((p) => (p.id === project.id ? project : p)))
  }
  const handleDeleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id))
  }

  // Contractor handlers
  const handleAddContractor = (contractor: Contractor) => {
    setContractors((prev) => [...prev, contractor])
  }
  const handleUpdateContractor = (contractor: Contractor) => {
    setContractors((prev) => prev.map((c) => (c.id === contractor.id ? contractor : c)))
  }
  const handleDeleteContractor = (id: string) => {
    setContractors((prev) => prev.filter((c) => c.id !== id))
  }

  // Overhead category handlers
  const handleAddOverheadCategory = (category: OverheadCategory) => {
    setOverheadCategories((prev) => [...prev, category])
  }
  const handleUpdateOverheadCategory = (category: OverheadCategory) => {
    setOverheadCategories((prev) => prev.map((c) => (c.id === category.id ? category : c)))
  }
  const handleDeleteOverheadCategory = (id: string) => {
    setOverheadCategories((prev) => prev.filter((c) => c.id !== id))
  }

  // Payment method handlers
  const handleAddPaymentMethod = (method: PaymentMethod) => {
    setPaymentMethods((prev) => [...prev, method])
  }
  const handleUpdatePaymentMethod = (method: PaymentMethod) => {
    setPaymentMethods((prev) => prev.map((m) => (m.id === method.id ? method : m)))
  }
  const handleDeletePaymentMethod = (id: string) => {
    setPaymentMethods((prev) => prev.filter((m) => m.id !== id))
  }

  // Sub-category handlers
  const handleAddSubCategory = (category: SubCategory) => {
    setSubCategories((prev) => [...prev, category])
  }
  const handleUpdateSubCategory = (category: SubCategory) => {
    setSubCategories((prev) => prev.map((c) => (c.id === category.id ? category : c)))
  }
  const handleDeleteSubCategory = (id: string) => {
    setSubCategories((prev) => prev.filter((c) => c.id !== id))
  }

  // Tax line handlers
  const handleAddTaxLine = (taxLine: TaxLine) => {
    setTaxLines((prev) => [...prev, taxLine])
  }
  const handleUpdateTaxLine = (taxLine: TaxLine) => {
    setTaxLines((prev) => prev.map((t) => (t.id === taxLine.id ? taxLine : t)))
  }
  const handleDeleteTaxLine = (id: string) => {
    setTaxLines((prev) => prev.filter((t) => t.id !== id))
  }

  // Recurring overhead handlers
  const handleAddRecurringOverhead = (item: RecurringOverhead) => {
    setRecurringOverhead((prev) => [...prev, item])
  }
  const handleUpdateRecurringOverhead = (item: RecurringOverhead) => {
    setRecurringOverhead((prev) => prev.map((r) => (r.id === item.id ? item : r)))
  }
  const handleDeleteRecurringOverhead = (id: string) => {
    setRecurringOverhead((prev) => prev.filter((r) => r.id !== id))
  }

  // Receipt handlers
  const handleSaveReceipt = (receipt: SavedReceipt) => {
    setSavedReceipts((prev) => [...prev, receipt])
  }
  const handleUpdateReceipt = (receipt: SavedReceipt) => {
    setSavedReceipts((prev) => prev.map((r) => (r.id === receipt.id ? receipt : r)))
  }
  const handleDeleteReceipt = (id: string) => {
    setSavedReceipts((prev) => prev.filter((r) => r.id !== id))
  }

  // Reimbursement handlers
  const handleSaveReimbursement = (reimbursement: SavedReimbursement) => {
    setSavedReimbursements((prev) => [...prev, reimbursement])
  }
  const handleUpdateReimbursement = (reimbursement: SavedReimbursement) => {
    setSavedReimbursements((prev) => prev.map((r) => (r.id === reimbursement.id ? reimbursement : r)))
  }
  const handleDeleteReimbursement = (id: string) => {
    setSavedReimbursements((prev) => prev.filter((r) => r.id !== id))
  }

  // Labor handlers
  const handleSaveLabor = (labor: SavedLabor) => {
    setSavedLabor((prev) => [...prev, labor])
  }
  const handleUpdateLabor = (labor: SavedLabor) => {
    setSavedLabor((prev) => prev.map((l) => (l.id === labor.id ? labor : l)))
  }
  const handleDeleteLabor = (id: string) => {
    setSavedLabor((prev) => prev.filter((l) => l.id !== id))
  }
  const handleUpdateLaborStatus = (id: string, status: SavedLabor["status"], amountPaid: number) => {
    setSavedLabor((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status, amountPaid } : l))
    )
  }

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "receipts", label: "Receipt Breakdown", icon: <Receipt className="h-4 w-4" /> },
    { id: "reimbursement", label: "Reimbursement", icon: <HandCoins className="h-4 w-4" /> },
    { id: "labor", label: "Labor", icon: <Clock className="h-4 w-4" /> },
  ]

  const manageItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "projects", label: "Projects", icon: <Building2 className="h-4 w-4" /> },
    { id: "contractors", label: "Contractors", icon: <Users className="h-4 w-4" /> },
    { id: "overhead", label: "Overhead", icon: <Wallet className="h-4 w-4" /> },
    { id: "payment-methods", label: "Payment Methods", icon: <CreditCard className="h-4 w-4" /> },
    { id: "sub-categories", label: "Sub-Categories", icon: <Tag className="h-4 w-4" /> },
    { id: "tax-lines", label: "Tax Lines", icon: <FileText className="h-4 w-4" /> },
  ]

  const isManageTab = ["projects", "contractors", "overhead", "payment-methods", "sub-categories", "tax-lines"].includes(activeTab)

  return (
    <div className="min-h-screen bg-background">
      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4">
            <Spinner className="h-8 w-8" />
            <p className="text-muted-foreground">Loading Job Cost Tracker...</p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b bg-card">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold text-foreground">Job Cost Tracker</h1>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Button
                  key={item.id}
                  variant={activeTab === item.id ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveTab(item.id)}
                  className="gap-2"
                >
                  {item.icon}
                  {item.label}
                </Button>
              ))}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant={isManageTab ? "default" : "ghost"} size="sm" className="gap-2">
                    Manage
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {manageItems.map((item) => (
                    <DropdownMenuItem
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className="gap-2"
                    >
                      {item.icon}
                      {item.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </nav>

            {/* Mobile Navigation */}
            <div className="md:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    Menu
                    <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  {navItems.map((item) => (
                    <DropdownMenuItem
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className="gap-2"
                    >
                      {item.icon}
                      {item.label}
                    </DropdownMenuItem>
                  ))}
                  <div className="my-1 h-px bg-border" />
                  {manageItems.map((item) => (
                    <DropdownMenuItem
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className="gap-2"
                    >
                      {item.icon}
                      {item.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {!isLoading && activeTab === "dashboard" && <Dashboard projects={projects} savedReceipts={savedReceipts} recurringOverhead={recurringOverhead} />}
        {!isLoading && activeTab === "receipts" && (
          <ReceiptBreakdown
            projects={projects}
            overheadCategories={overheadCategories}
            paymentMethods={paymentMethods}
            subCategories={subCategories}
            taxLines={taxLines}
            savedReceipts={savedReceipts}
            onSaveReceipt={handleSaveReceipt}
            onUpdateReceipt={handleUpdateReceipt}
            onDeleteReceipt={handleDeleteReceipt}
          />
        )}
        {!isLoading && activeTab === "reimbursement" && (
          <Reimbursement
            projects={projects}
            contractors={contractors}
            savedReimbursements={savedReimbursements}
            onSaveReimbursement={handleSaveReimbursement}
            onUpdateReimbursement={handleUpdateReimbursement}
            onDeleteReimbursement={handleDeleteReimbursement}
          />
        )}
        {!isLoading && activeTab === "labor" && (
          <Labor
            projects={projects}
            contractors={contractors}
            savedLabor={savedLabor}
            onSaveLabor={handleSaveLabor}
            onUpdateLabor={handleUpdateLabor}
            onDeleteLabor={handleDeleteLabor}
            onUpdateLaborStatus={handleUpdateLaborStatus}
          />
        )}
        {!isLoading && activeTab === "projects" && (
          <ManageProjects
            projects={projects}
            subCategories={subCategories}
            onAddProject={handleAddProject}
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
          />
        )}
        {!isLoading && activeTab === "contractors" && (
          <ManageContractors
            contractors={contractors}
            onAddContractor={handleAddContractor}
            onUpdateContractor={handleUpdateContractor}
            onDeleteContractor={handleDeleteContractor}
          />
        )}
        {!isLoading && activeTab === "overhead" && (
          <ManageOverhead
            categories={overheadCategories}
            onAddCategory={handleAddOverheadCategory}
            onUpdateCategory={handleUpdateOverheadCategory}
            onDeleteCategory={handleDeleteOverheadCategory}
            recurringOverhead={recurringOverhead}
            onAddRecurringOverhead={handleAddRecurringOverhead}
            onUpdateRecurringOverhead={handleUpdateRecurringOverhead}
            onDeleteRecurringOverhead={handleDeleteRecurringOverhead}
          />
        )}
        {!isLoading && activeTab === "payment-methods" && (
          <ManagePaymentMethods
            paymentMethods={paymentMethods}
            onAddPaymentMethod={handleAddPaymentMethod}
            onUpdatePaymentMethod={handleUpdatePaymentMethod}
            onDeletePaymentMethod={handleDeletePaymentMethod}
          />
        )}
        {!isLoading && activeTab === "sub-categories" && (
          <ManageSubCategories
            subCategories={subCategories}
            onAddSubCategory={handleAddSubCategory}
            onUpdateSubCategory={handleUpdateSubCategory}
            onDeleteSubCategory={handleDeleteSubCategory}
          />
        )}
        {!isLoading && activeTab === "tax-lines" && (
          <ManageTaxLines
            taxLines={taxLines}
            onAddTaxLine={handleAddTaxLine}
            onUpdateTaxLine={handleUpdateTaxLine}
            onDeleteTaxLine={handleDeleteTaxLine}
          />
        )}
      </main>
    </div>
  )
}
