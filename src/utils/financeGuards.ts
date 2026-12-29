import type { Budget } from '../types/budget'
import type { Category } from '../types/category'
import type { Transaction } from '../types/transaction'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value > 0
}

function isTransactionType(value: unknown): boolean {
  return value === 'INCOME' || value === 'EXPENSE'
}

export function isTransaction(value: unknown): value is Transaction {
  return isRecord(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.description) &&
    isPositiveInteger(value.amountInCents) &&
    typeof value.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.date) &&
    isTransactionType(value.type) &&
    isNonEmptyString(value.categoryId)
}

export function isCategory(value: unknown): value is Category {
  return isRecord(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.name) &&
    isTransactionType(value.type) &&
    isNonEmptyString(value.color) &&
    isNonEmptyString(value.icon)
}

export function isBudget(value: unknown): value is Budget {
  return isRecord(value) &&
    isNonEmptyString(value.id) &&
    typeof value.month === 'string' &&
    /^\d{4}-(0[1-9]|1[0-2])$/.test(value.month) &&
    isPositiveInteger(value.limitInCents) &&
    (
      value.categoryId === null ||
      isNonEmptyString(value.categoryId)
    )
}