import '@testing-library/jest-dom'
import { vi } from 'vitest'

vi.mock('next/headers', () => ({
  headers: () => new Map(),
}))

vi.mock('server-only', () => ({
  default: {},
}))

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
})
