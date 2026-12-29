import { afterEach, describe, expect, it, vi } from 'vitest'
import { isCategory } from '../../utils/financeGuards'
import { readStorage, writeStorage } from './storage'

const category = {
  id: 'food',
  name: 'Alimentação',
  type: 'EXPENSE',
  color: '#17634c',
  icon: '🍔',
}

function createStorageMock(raw: string | null) {
  const getItem = vi.fn(() => raw)
  const setItem = vi.fn()

  vi.stubGlobal('localStorage', {
    getItem,
    setItem,
  })

  return { getItem, setItem }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('readStorage', () => {
  it('Read_WithoutData_ReturnsEmptyList', () => {
    createStorageMock(null)

    expect(readStorage('categories', isCategory)).toEqual([])
  })

  it('Read_WithValidData_ReturnsCategories', () => {
    createStorageMock(JSON.stringify([category]))

    expect(readStorage('categories', isCategory))
      .toEqual([category])
  })

  it('Read_WithInvalidJson_ThrowsError', () => {
    createStorageMock('{invalid')

    expect(() => readStorage('categories', isCategory))
      .toThrow('Dados locais inválidos')
  })

  it('Read_WithObject_ThrowsError', () => {
    createStorageMock(JSON.stringify(category))

    expect(() => readStorage('categories', isCategory))
      .toThrow('Dados locais inválidos')
  })

  it('Read_WithInvalidItem_ThrowsError', () => {
    createStorageMock(JSON.stringify([
      category,
      { ...category, type: 'INVALID' },
    ]))

    expect(() => readStorage('categories', isCategory))
      .toThrow('Dados locais inválidos')
  })
})

describe('writeStorage', () => {
  it('Write_WithCategories_SerializesData', () => {
    const storage = createStorageMock(null)

    writeStorage('categories', [category])

    expect(storage.setItem).toHaveBeenCalledWith(
      'categories',
      JSON.stringify([category]),
    )
  })
})