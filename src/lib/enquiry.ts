import { useSyncExternalStore } from 'react'
import { catalogue } from '../data/products'

// ---- enquiry list: product ids, kept in localStorage -------------------------
const KEY = 've-enquiry'
const known = (id: string) => catalogue.some((p) => p.id === id)

function load(): string[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(raw) ? raw.filter((id): id is string => typeof id === 'string' && known(id)) : []
  } catch {
    return []
  }
}

let list: string[] = typeof window === 'undefined' ? [] : load()
const listeners = new Set<() => void>()

function set(next: string[]) {
  list = next
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    /* storage unavailable: keep the list in memory */
  }
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const enquiry = {
  toggle: (id: string) => set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]),
  add: (id: string) => {
    if (!list.includes(id)) set([...list, id])
  },
  get: () => list,
}

export function useEnquiry() {
  return useSyncExternalStore(subscribe, enquiry.get, enquiry.get)
}

// ---- contact form draft: the catalogue fills it in and jumps to the form ------
type Draft = { message: string; nonce: number }
let draft: Draft = { message: '', nonce: 0 }
const draftListeners = new Set<() => void>()

export function setContactDraft(message: string) {
  draft = { message, nonce: draft.nonce + 1 }
  draftListeners.forEach((l) => l())
}

export function useContactDraft() {
  return useSyncExternalStore(
    (l) => {
      draftListeners.add(l)
      return () => draftListeners.delete(l)
    },
    () => draft,
    () => draft,
  )
}
