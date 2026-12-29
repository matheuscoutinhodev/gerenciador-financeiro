import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import { financeApi } from '../api/financeApi'
import type {
  CreateTransactionInput,
  Transaction,
} from '../types/transaction'
import { useTransactionStore } from './transactionStore'

vi.mock('../api/financeApi', () => ({
  financeApi: {
    transactions: {
      list: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    },
  },
}))

const input: CreateTransactionInput = {
  description: 'Supermercado',
  amountInCents: 8000,
  date: '2026-12-10',
  type: 'EXPENSE',
  categoryId: 'food',
}

const transaction: Transaction = {
  ...input,
  id: 'transaction-1',
}

describe('useTransactionStore', () => {
  beforeEach(() => {
    vi.resetAllMocks()

    useTransactionStore.setState(
      useTransactionStore.getInitialState(),
      true,
    )
  })

  afterEach(() => {
    useTransactionStore.setState(
      useTransactionStore.getInitialState(),
      true,
    )
  })

  it('FetchTransactions_WithRecords_UpdatesState', async () => {
    vi.mocked(financeApi.transactions.list)
      .mockResolvedValue([transaction])

    await useTransactionStore.getState().fetchTransactions()

    const state = useTransactionStore.getState()

    expect(state.transactions).toEqual([transaction])
    expect(state.isLoading).toBe(false)
    expect(state.error).toBeNull()
  })

  it('FetchTransactions_WhenApiFails_SetsError', async () => {
    vi.mocked(financeApi.transactions.list)
      .mockRejectedValue(new Error('Falha na consulta.'))

    await useTransactionStore.getState().fetchTransactions()

    const state = useTransactionStore.getState()

    expect(state.transactions).toEqual([])
    expect(state.isLoading).toBe(false)
    expect(state.error).toBe('Falha na consulta.')
  })

  it('CreateTransaction_WithValidInput_AddsTransaction', async () => {
    vi.mocked(financeApi.transactions.create)
      .mockResolvedValue(transaction)

    const success = await useTransactionStore
      .getState()
      .createTransaction(input)

    const state = useTransactionStore.getState()

    expect(success).toBe(true)
    expect(financeApi.transactions.create).toHaveBeenCalledWith(input)
    expect(state.transactions).toEqual([transaction])
    expect(state.isSaving).toBe(false)
    expect(state.error).toBeNull()
  })

  it('CreateTransaction_WhenApiFails_PreservesState', async () => {
    vi.mocked(financeApi.transactions.create)
      .mockRejectedValue(new Error('Falha ao salvar.'))

    const success = await useTransactionStore
      .getState()
      .createTransaction(input)

    const state = useTransactionStore.getState()

    expect(success).toBe(false)
    expect(state.transactions).toEqual([])
    expect(state.isSaving).toBe(false)
    expect(state.error).toBe('Falha ao salvar.')
  })

  it('UpdateTransaction_WithExistingId_UpdatesState', async () => {
    useTransactionStore.setState({
      transactions: [transaction],
    })

    const updated: Transaction = {
      ...transaction,
      amountInCents: 9500,
    }

    vi.mocked(financeApi.transactions.update)
      .mockResolvedValue(updated)

    const success = await useTransactionStore
      .getState()
      .updateTransaction(transaction.id, {
        amountInCents: 9500,
      })

    const state = useTransactionStore.getState()

    expect(success).toBe(true)
    expect(state.transactions).toEqual([updated])
    expect(state.isSaving).toBe(false)
  })

  it('DeleteTransaction_WithExistingId_RemovesTransaction', async () => {
    useTransactionStore.setState({
      transactions: [transaction],
    })

    vi.mocked(financeApi.transactions.remove)
      .mockResolvedValue(undefined)

    const success = await useTransactionStore
      .getState()
      .deleteTransaction(transaction.id)

    const state = useTransactionStore.getState()

    expect(success).toBe(true)
    expect(state.transactions).toEqual([])
    expect(state.isSaving).toBe(false)
  })

  it('DeleteTransaction_WhenApiFails_PreservesTransaction', async () => {
    useTransactionStore.setState({
      transactions: [transaction],
    })

    vi.mocked(financeApi.transactions.remove)
      .mockRejectedValue(new Error('Falha ao excluir.'))

    const success = await useTransactionStore
      .getState()
      .deleteTransaction(transaction.id)

    const state = useTransactionStore.getState()

    expect(success).toBe(false)
    expect(state.transactions).toEqual([transaction])
    expect(state.error).toBe('Falha ao excluir.')
    expect(state.isSaving).toBe(false)
  })

  it('CreateTransaction_WhenSaving_DoesNotSubmitAgain', async () => {
    useTransactionStore.setState({
      isSaving: true,
    })

    const success = await useTransactionStore
      .getState()
      .createTransaction(input)

    expect(success).toBe(false)
    expect(financeApi.transactions.create).not.toHaveBeenCalled()
  })

  it('ClearError_WithExistingError_RemovesError', () => {
    useTransactionStore.setState({
      error: 'Erro de exemplo.',
    })

    useTransactionStore.getState().clearError()

    expect(useTransactionStore.getState().error).toBeNull()
  })
})