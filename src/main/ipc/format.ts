import { load as parseYaml, dump as dumpYaml } from 'js-yaml'
import { XMLBuilder, XMLParser } from 'fast-xml-parser'
import type { FormatProcessInput, FormatResult } from '../../../shared/types'

export async function formatProcess(input: FormatProcessInput): Promise<FormatResult> {
  try {
    const parsed = parseContent(input.content, input.inputFormat)
    const result = serializeContent(parsed, input.outputFormat, input.options)
    return { result, error: undefined }
  } catch (e) {
    return { result: '', error: (e as Error).message }
  }
}

export async function validateFormat(content: string, format: string): Promise<{ valid: boolean; errors: string[] }> {
  try {
    parseContent(content, format as any)
    return { valid: true, errors: [] }
  } catch (e) {
    return { valid: false, errors: [(e as Error).message] }
  }
}

function parseContent(content: string, format: string): unknown {
  switch (format) {
    case 'json':
      return JSON.parse(content)
    case 'yaml':
      return parseYaml(content)
    case 'xml':
      const parser = new XMLParser({ ignoreAttributes: false, parseAttributeValue: true })
      return parser.parse(content)
    default:
      throw new Error(`Unsupported format: ${format}`)
  }
}

function serializeContent(data: unknown, format: string, options: { indentSize?: number }): string {
  const indent = options.indentSize ?? 2
  switch (format) {
    case 'json':
      return JSON.stringify(data, null, indent)
    case 'yaml':
      return dumpYaml(data, { indent })
    case 'xml':
      const builder = new XMLBuilder({
        ignoreAttributes: false,
        format: true,
        indentBy: ' '.repeat(indent)
      })
      return builder.build(data)
    default:
      throw new Error(`Unsupported format: ${format}`)
  }
}
