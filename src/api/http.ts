export async function request<T>(
  baseUrl: string,
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(
    `${baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`,
    {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    },
  )

  if (!response.ok) {
    throw new Error(`Falha na API (HTTP ${response.status}).`)
  }

  if (response.status === 204) {
    return undefined as T
  }

  const data: unknown = await response.json()

  return data as T
}