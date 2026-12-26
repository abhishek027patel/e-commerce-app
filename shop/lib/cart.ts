"use client"
import { useSyncExternalStore } from "react"

/** Kept in this browser for now. The cart API replaces it once customer accounts exist. */
export type Cart = Record<string, number>

const KEY = "cart"
const EMPTY: Cart = {}
const listeners = new Set<() => void>()
let cached: { raw: string | null; cart: Cart } = { raw: null, cart: EMPTY }

function read(): Cart {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
  } catch {
    return cached.cart
  }
  if (raw === cached.raw) return cached.cart
  let cart = EMPTY
  try {
    const entries = Object.entries(JSON.parse(raw ?? "{}") as object)
    cart = Object.fromEntries(entries.filter(([, n]) => Number.isInteger(n) && n > 0))
  } catch {}
  cached = { raw, cart }
  return cart
}

export function setQuantity(slug: string, quantity: number) {
  const { [slug]: _, ...rest } = read()
  const cart = quantity > 0 ? { ...rest, [slug]: quantity } : rest
  const raw = JSON.stringify(cart)
  cached = { raw, cart }
  try {
    localStorage.setItem(KEY, raw)
  } catch {}
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY)
