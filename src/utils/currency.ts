const formatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export function formatCurrency(amountInCents: number): string {
  return formatter.format(amountInCents / 100)
}