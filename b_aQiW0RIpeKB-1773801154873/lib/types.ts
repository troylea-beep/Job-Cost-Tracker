export interface Project {
  id: string
  name: string
  client: string
  status: "Open" | "Closed"
  type: "Small Job" | "Medium Project" | "Large Renovation"
  chargedAmount: number
  materials: number
  reimbursements: number
  labor: number
  budgetCategories?: BudgetCategory[]
}

export interface BudgetCategory {
  name: string
  budgetAmount: number
  actual: number
}

export interface Contractor {
  id: string
  name: string
  hourlyRate: number
}

export interface OverheadCategory {
  id: string
  name: string
}

export interface PaymentMethod {
  id: string
  name: string
}

export interface SubCategory {
  id: string
  name: string
}

export interface TaxLine {
  id: string
  name: string
}

export interface RecurringOverhead {
  id: string
  name: string
  categoryId: string
  amount: number
  frequency: "Monthly" | "Quarterly" | "Yearly"
  startDate: Date
  endDate?: Date
  notes: string
  isActive: boolean
}

export interface ReceiptLine {
  id: number
  description: string
  lineAmount: number
  itemTax: number
  allocatedTo: "Project" | "Overhead" | ""
  projectId: string
  subCategory: string
  overheadCategory: string
  taxLine: string
  notes: string
}

export interface SavedReceipt {
  id: string
  vendor: string
  receiptNumber: string
  receiptDate: Date
  paymentMethod: string
  totalAmount: number
  lines: ReceiptLine[]
  savedAt: Date
}

export interface ReimbursementLine {
  id: number
  date: Date | null
  projectId: string
  vendor: string
  description: string
  category: string
  amount: number
  notes: string
}

export interface SavedReimbursement {
  id: string
  contractorId: string
  dateSubmitted: Date
  totalReimbursement: number
  lines: ReimbursementLine[]
  savedAt: Date
}

export interface LaborAllocation {
  id: number
  projectId: string
  subCategory: string
  hoursAllocated: number
  notes: string
}

export interface SavedLabor {
  id: string
  contractorId: string
  date: Date
  startTime: string
  endTime: string
  lunchBreak: number
  totalHours: number
  hourlyRate: number
  dailyNotes: string
  allocations: LaborAllocation[]
  status: "Unpaid" | "Partial" | "Paid"
  amountPaid: number
  savedAt: Date
}
