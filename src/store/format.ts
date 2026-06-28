import { create } from 'zustand'
import type { FormatDataFormat, FormatResult } from '../../shared/types'

interface FormatStore {
  inputContent: string
  outputContent: string
  inputFormat: FormatDataFormat
  outputFormat: FormatDataFormat
  indentSize: number
  formatResult: FormatResult | null
  loading: boolean
  error: string | null
  setInputContent: (content: string) => void
  setOutputContent: (content: string) => void
  setInputFormat: (format: FormatDataFormat) => void
  setOutputFormat: (format: FormatDataFormat) => void
  setIndentSize: (size: number) => void
  setFormatResult: (result: FormatResult | null) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  swapFormats: () => void
  reset: () => void
}

const initialState = {
  inputContent: '',
  outputContent: '',
  inputFormat: 'json' as FormatDataFormat,
  outputFormat: 'yaml' as FormatDataFormat,
  indentSize: 2,
  formatResult: null,
  loading: false,
  error: null
}

export const useFormatStore = create<FormatStore>((set) => ({
  ...initialState,
  setInputContent: (inputContent) => set({ inputContent }),
  setOutputContent: (outputContent) => set({ outputContent }),
  setInputFormat: (inputFormat) => set({ inputFormat }),
  setOutputFormat: (outputFormat) => set({ outputFormat }),
  setIndentSize: (indentSize) => set({ indentSize }),
  setFormatResult: (formatResult) => set({ formatResult }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  swapFormats: () => set((s) => ({
    inputFormat: s.outputFormat,
    outputFormat: s.inputFormat,
    inputContent: s.outputContent,
    outputContent: s.inputContent
  })),
  reset: () => set(initialState)
}))
