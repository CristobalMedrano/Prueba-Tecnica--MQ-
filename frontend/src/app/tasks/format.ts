import type { Currency } from "./types"

const clpFormatter = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
})

const ufFormatter = new Intl.NumberFormat("es-CL", {
  maximumFractionDigits: 4,
})

export function formatClp(value: string | number): string {
  return clpFormatter.format(Number(value || 0))
}

export function formatUf(value: string | number): string {
  return `${ufFormatter.format(Number(value || 0))} UF`
}

export function formatMoney(value: string | number, currency: Currency): string {
  return currency === "UF" ? formatUf(value) : formatClp(value)
}

export function normalizeDecimalInput(value: string): string {
  const cleanValue = value.trim().replace(/\s/g, "")

  if (cleanValue.includes(",")) {
    return cleanValue.replace(/\./g, "").replace(",", ".")
  }

  const dotCount = (cleanValue.match(/\./g) ?? []).length
  if (dotCount > 1) {
    return cleanValue.replace(/\./g, "")
  }

  const [integerPart, decimalPart] = cleanValue.split(".")
  if (decimalPart?.length === 3 && integerPart.length <= 3) {
    return `${integerPart}${decimalPart}`
  }

  return cleanValue
}
