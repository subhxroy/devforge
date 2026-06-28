import type { DbConnectInput, DbTable, DbColumn, DbQueryInput, DbQueryResult } from '../../../shared/types'

const connections = new Map<string, { type: string; close: () => Promise<void>; query: (sql: string) => Promise<{ rows: Record<string, unknown>[]; columns: string[]; rowCount: number }>; getTables: () => Promise<DbTable[]>; getSchema: (table: string) => Promise<DbColumn[]> }>()

function genId(): string {
  return `conn_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

export async function dbConnect(input: DbConnectInput): Promise<{ connectionId: string; schema: Record<string, unknown> }> {
  const id = genId()
  let handler: ReturnType<typeof createHandler>
  const { type } = input

  if (type === 'sqlite') {
    const Database = require('better-sqlite3') as any
    const db = new Database(input.filePath, { readonly: true })
    handler = createHandler(db, 'sqlite')
  } else if (type === 'postgresql') {
    const { Client } = require('pg')
    const client = new Client({ connectionString: input.connectionString })
    await client.connect()
    handler = createHandler(client, 'postgresql')
  } else if (type === 'mysql') {
    const mysql = require('mysql2/promise')
    const conn = await mysql.createConnection({
      host: input.host, port: input.port, user: input.user,
      password: input.password, database: input.database
    })
    handler = createHandler(conn, 'mysql')
  } else {
    throw new Error(`Unsupported database type: ${type}`)
  }

  connections.set(id, handler)
  const tables = await handler.getTables()
  return { connectionId: id, schema: { tables } }
}

function createHandler(db: any, type: string) {
  return {
    type,
    close: async () => {
      if (type === 'sqlite') db.close()
      else if (type === 'postgresql') await db.end()
      else await db.end()
    },
    query: async (sql: string) => {
      if (type === 'sqlite') {
        const stmt = db.prepare(sql)
        const rows = stmt.all() as Record<string, unknown>[]
        const columns = rows.length > 0 ? Object.keys(rows[0]) : []
        return { rows, columns, rowCount: rows.length }
      } else if (type === 'postgresql') {
        const result = await db.query(sql)
        return { rows: result.rows, columns: result.fields?.map((f: any) => f.name) || [], rowCount: result.rowCount || 0 }
      } else {
        const [rows, cols] = await db.execute(sql)
        const columns = cols?.map((c: any) => c.name) || []
        return { rows: rows as Record<string, unknown>[], columns, rowCount: (rows as any[]).length }
      }
    },
    getTables: async () => {
      if (type === 'sqlite') {
        const rows = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all() as { name: string }[]
        return rows.map((r) => ({ name: r.name }))
      } else if (type === 'postgresql') {
        const result = await db.query("SELECT table_name as name FROM information_schema.tables WHERE table_schema='public'")
        return result.rows.map((r: any) => ({ name: r.name }))
      } else {
        const [rows] = await db.execute('SHOW TABLES')
        const key = Object.keys(rows[0] || {})[0]
        return (rows as any[]).map((r: any) => ({ name: r[key] }))
      }
    },
    getSchema: async (table: string) => {
      if (type === 'sqlite') {
        const rows = db.prepare(`PRAGMA table_info(${table})`).all() as any[]
        return rows.map((r) => ({
          name: r.name, type: r.type, nullable: !r.notnull,
          defaultValue: r.dflt_value, isPrimaryKey: r.pk === 1,
          isForeignKey: false, references: undefined
        }))
      } else {
        const result = await db.query(`
          SELECT column_name as name, data_type as type, is_nullable as nullable,
                 column_default as default_value
          FROM information_schema.columns
          WHERE table_name = '${table}'
          ORDER BY ordinal_position
        `)
        return (result.rows as any[]).map((r: any) => ({
          name: r.name, type: r.type, nullable: r.nullable === 'YES',
          defaultValue: r.default_value, isPrimaryKey: false,
          isForeignKey: false, references: undefined
        }))
      }
    }
  }
}

export async function dbDisconnect(input: { connectionId: string }): Promise<boolean> {
  const handler = connections.get(input.connectionId)
  if (handler) {
    await handler.close()
    connections.delete(input.connectionId)
    return true
  }
  return false
}

export async function dbGetTables(input: { connectionId: string }): Promise<DbTable[]> {
  const handler = connections.get(input.connectionId)
  if (!handler) throw new Error('Connection not found')
  return handler.getTables()
}

export async function dbGetSchema(input: { connectionId: string; table: string }): Promise<DbColumn[]> {
  const handler = connections.get(input.connectionId)
  if (!handler) throw new Error('Connection not found')
  return handler.getSchema(input.table)
}

export async function dbQuery(input: DbQueryInput): Promise<DbQueryResult> {
  const handler = connections.get(input.connectionId)
  if (!handler) throw new Error('Connection not found')
  const start = Date.now()
  const result = await handler.query(input.sql)
  const executionTime = Date.now() - start
  return { ...result, executionTime }
}
