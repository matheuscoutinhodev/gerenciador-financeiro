export function readStorage<T>(
  key: string,
  isEntity: (value: unknown) => value is T,
): T[] {
  const raw = localStorage.getItem(key)

  if (raw === null) {
    return []
  }

  let parsed: unknown

  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error(`Dados locais inválidos para ${key}.`)
  }

  if (!Array.isArray(parsed)) {
    throw new Error(`Dados locais inválidos para ${key}.`)
  }

  return parsed.map((item: unknown) => {
    if (!isEntity(item)) {
      throw new Error(`Dados locais inválidos para ${key}.`)
    }

    return item
  })
}

export function writeStorage<T>(
  key: string,
  data: T[],
): void {
  localStorage.setItem(key, JSON.stringify(data))
}