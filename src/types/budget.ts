export interface Budget {
  id: string
  month: string
  limitInCents: number
  categoryId: string | null
}

export type CreateBudgetInput = Omit<Budget, 'id'>

export type UpdateBudgetInput = Partial<CreateBudgetInput>