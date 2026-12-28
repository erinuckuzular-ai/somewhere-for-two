import { useSyncExternalStore } from 'react'
import { emptyFilters, type Filters, type SortKey } from './data'

// Filters survive moving between pages in one visit, but start fresh next time.
export type Tab = 'all' | 'todo' | 'love' | 'maybe' | 'pass'
let state: { f: Filters; sort: SortKey; tab: Tab } = { f: emptyFilters, sort: 'score', tab: 'all' }
const ls = new Set<() => void>()
const emit = () => ls.forEach((l) => l())

export const setFilters = (patch: Partial<Filters>) => { state = { ...state, f: { ...state.f, ...patch } }; emit() }
export const setTab = (tab: Tab) => { state = { ...state, tab }; emit() }
export const resetFilters = (patch: Partial<Filters> = {}) => { state = { ...state, tab: 'all', f: { ...emptyFilters, ...patch } }; emit() }
export const setSort = (sort: SortKey) => { state = { ...state, sort }; emit() }
export const useFilters = () => useSyncExternalStore((cb) => { ls.add(cb); return () => ls.delete(cb) }, () => state)
