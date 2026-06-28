import { z } from 'zod'

// ─── Module names ───
export const MODULES = [
  'git', 'project', 'database', 'api-client', 'file-diff',
  'log-analyzer', 'docker', 'ssh', 'snippets', 'formatter',
  'profiler', 'env-manager', 'settings'
] as const

export type ModuleName = typeof MODULES[number]

export const MODULE_LABELS: Record<ModuleName, string> = {
  'git': 'Git Visualizer',
  'project': 'Project Analyzer',
  'database': 'Database Browser',
  'api-client': 'API Client',
  'file-diff': 'File Comparison',
  'log-analyzer': 'Log Analyzer',
  'docker': 'Docker Manager',
  'ssh': 'SSH / SFTP',
  'snippets': 'Terminal Snippets',
  'formatter': 'JSON · XML · YAML',
  'profiler': 'Performance Profiler',
  'env-manager': 'Environment Variables',
  'settings': 'Settings'
}

export const MODULE_SECTIONS: Record<string, ModuleName[]> = {
  'WORKSPACE': ['git', 'project', 'profiler'],
  'DATA': ['database', 'formatter', 'log-analyzer'],
  'NETWORK': ['api-client', 'ssh'],
  'SYSTEM': ['docker', 'env-manager', 'snippets'],
  'UTILITIES': ['file-diff']
}

// ─── Theme ───
export const ThemeSchema = z.enum(['system', 'dark', 'light'])
export type Theme = z.infer<typeof ThemeSchema>

// ─── App state ───
export const AppStateSchema = z.object({
  activeModule: z.string(),
  theme: ThemeSchema.default('dark')
})
export type AppState = z.infer<typeof AppStateSchema>

// ─── Git ───
export const GitCommitSchema = z.object({
  hash: z.string(),
  authorName: z.string(),
  authorEmail: z.string(),
  message: z.string(),
  timestamp: z.number(),
  branch: z.string().optional(),
  parents: z.array(z.string()),
  refs: z.array(z.string())
})
export type GitCommit = z.infer<typeof GitCommitSchema>

export const GitBranchSchema = z.object({
  name: z.string(),
  isRemote: z.boolean(),
  isCurrent: z.boolean(),
  commitHash: z.string()
})
export type GitBranch = z.infer<typeof GitBranchSchema>

export const GitStatusSchema = z.object({
  staged: z.array(z.string()),
  unstaged: z.array(z.string()),
  untracked: z.array(z.string()),
  conflicts: z.array(z.string())
})
export type GitStatus = z.infer<typeof GitStatusSchema>

export const GitStashSchema = z.object({
  index: z.number(),
  message: z.string(),
  hash: z.string()
})
export type GitStash = z.infer<typeof GitStashSchema>

export const GitOpenRepoInput = z.object({
  repoPath: z.string()
})
export type GitOpenRepoInput = z.infer<typeof GitOpenRepoInput>

export const GitLogInput = z.object({
  repoPath: z.string(),
  limit: z.number().default(100),
  branch: z.string().optional()
})
export type GitLogInput = z.infer<typeof GitLogInput>

export const GitDiffInput = z.object({
  repoPath: z.string(),
  commitHash: z.string().optional(),
  filePath: z.string().optional()
})
export type GitDiffInput = z.infer<typeof GitDiffInput>

// ─── Project Analyzer ───
export const ProjectStatsSchema = z.object({
  totalFiles: z.number(),
  totalLines: z.number(),
  totalSize: z.number(),
  languages: z.record(z.object({ files: z.number(), lines: z.number(), percentage: z.number() })),
  largestFiles: z.array(z.object({ path: z.string(), size: z.number(), lines: z.number() })),
  lastCommit: z.string().optional()
})
export type ProjectStats = z.infer<typeof ProjectStatsSchema>

export const DependencySchema = z.object({
  name: z.string(),
  version: z.string(),
  type: z.enum(['dev', 'prod', 'peer']),
  registryUrl: z.string().optional()
})
export type Dependency = z.infer<typeof DependencySchema>

export const TodoCommentSchema = z.object({
  file: z.string(),
  line: z.number(),
  type: z.enum(['TODO', 'FIXME', 'HACK', 'NOTE', 'XXX']),
  text: z.string()
})
export type TodoComment = z.infer<typeof TodoCommentSchema>

// ─── Database ───
export const DbConnectionType = z.enum(['sqlite', 'postgresql', 'mysql'])
export type DbConnectionType = z.infer<typeof DbConnectionType>

export const DbConnectInput = z.object({
  type: DbConnectionType,
  connectionString: z.string().optional(),
  filePath: z.string().optional(),
  host: z.string().optional(),
  port: z.number().optional(),
  user: z.string().optional(),
  password: z.string().optional(),
  database: z.string().optional(),
  nickname: z.string().optional()
})
export type DbConnectInput = z.infer<typeof DbConnectInput>

export const DbTableSchema = z.object({
  name: z.string(),
  rowCount: z.number().optional(),
  schema: z.string().default('public')
})
export type DbTable = z.infer<typeof DbTableSchema>

export const DbColumnSchema = z.object({
  name: z.string(),
  type: z.string(),
  nullable: z.boolean(),
  defaultValue: z.string().nullable(),
  isPrimaryKey: z.boolean(),
  isForeignKey: z.boolean(),
  references: z.string().optional()
})
export type DbColumn = z.infer<typeof DbColumnSchema>

export const DbQueryInput = z.object({
  connectionId: z.string(),
  sql: z.string()
})
export type DbQueryInput = z.infer<typeof DbQueryInput>

export const DbQueryResultSchema = z.object({
  columns: z.array(z.string()),
  rows: z.array(z.record(z.any())),
  rowCount: z.number(),
  executionTime: z.number()
})
export type DbQueryResult = z.infer<typeof DbQueryResultSchema>

// ─── API Client ───
export const HttpMethodSchema = z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'])
export type HttpMethod = z.infer<typeof HttpMethodSchema>

export const AuthTypeSchema = z.enum(['none', 'bearer', 'basic', 'api-key', 'oauth2'])
export type AuthType = z.infer<typeof AuthTypeSchema>

export const ApiRequestInput = z.object({
  method: HttpMethodSchema.default('GET'),
  url: z.string(),
  headers: z.record(z.string()).default({}),
  body: z.string().optional(),
  bodyType: z.enum(['none', 'json', 'xml', 'text', 'form']).default('none'),
  auth: z.object({
    type: AuthTypeSchema.default('none'),
    token: z.string().optional(),
    username: z.string().optional(),
    password: z.string().optional(),
    keyName: z.string().optional(),
    keyValue: z.string().optional()
  }).default({}),
  timeout: z.number().default(30000)
})
export type ApiRequestInput = z.infer<typeof ApiRequestInput>

export const ApiResponseSchema = z.object({
  status: z.number(),
  statusText: z.string(),
  headers: z.record(z.string()),
  body: z.string(),
  timings: z.object({
    dns: z.number().optional(),
    connect: z.number().optional(),
    tls: z.number().optional(),
    firstByte: z.number().optional(),
    total: z.number()
  }),
  size: z.number()
})
export type ApiResponse = z.infer<typeof ApiResponseSchema>

// ─── Log Analyzer ───
export const LogEntrySchema = z.object({
  lineNumber: z.number(),
  timestamp: z.string().optional(),
  level: z.enum(['ERROR', 'WARN', 'INFO', 'DEBUG', 'UNKNOWN']).default('UNKNOWN'),
  message: z.string()
})
export type LogEntry = z.infer<typeof LogEntrySchema>

export const LogOpenResultSchema = z.object({
  filePath: z.string(),
  size: z.number(),
  totalLines: z.number(),
  entries: z.array(LogEntrySchema),
  format: z.string()
})
export type LogOpenResult = z.infer<typeof LogOpenResultSchema>

// ─── Docker ───
export const DockerContainerSchema = z.object({
  id: z.string(),
  name: z.string(),
  image: z.string(),
  status: z.enum(['running', 'stopped', 'paused', 'exited']),
  state: z.string(),
  cpu: z.number().optional(),
  memory: z.number().optional(),
  memoryLimit: z.number().optional(),
  ports: z.string().optional(),
  created: z.string()
})
export type DockerContainer = z.infer<typeof DockerContainerSchema>

// ─── SSH ───
export const SshConnectInput = z.object({
  host: z.string(),
  port: z.number().default(22),
  username: z.string(),
  authMethod: z.enum(['password', 'key']),
  password: z.string().optional(),
  keyPath: z.string().optional(),
  passphrase: z.string().optional()
})
export type SshConnectInput = z.infer<typeof SshConnectInput>

// ─── Snippet ───
export const SnippetVariableSchema = z.object({
  name: z.string(),
  description: z.string().default(''),
  defaultValue: z.string().optional()
})
export type SnippetVariable = z.infer<typeof SnippetVariableSchema>

export const SnippetSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().default(''),
  command: z.string(),
  language: z.string().default('bash'),
  tags: z.array(z.string()).default([]),
  variables: z.array(SnippetVariableSchema).default([]),
  createdAt: z.number(),
  usedAt: z.number().optional(),
  useCount: z.number().default(0)
})
export type Snippet = z.infer<typeof SnippetSchema>

// ─── Formatter ───
export const FormatDataFormat = z.enum(['json', 'yaml', 'xml'])
export type FormatDataFormat = z.infer<typeof FormatDataFormat>

export const FormatProcessInput = z.object({
  content: z.string(),
  inputFormat: FormatDataFormat,
  outputFormat: FormatDataFormat,
  options: z.object({
    indentSize: z.number().default(2)
  }).default({})
})
export type FormatProcessInput = z.infer<typeof FormatProcessInput>

export const FormatResultSchema = z.object({
  result: z.string(),
  error: z.string().optional()
})
export type FormatResult = z.infer<typeof FormatResultSchema>

// ─── Performance ───
export const SystemStatsSchema = z.object({
  cpu: z.object({
    overall: z.number(),
    cores: z.array(z.number())
  }),
  memory: z.object({
    used: z.number(),
    total: z.number(),
    swapUsed: z.number().optional(),
    swapTotal: z.number().optional()
  }),
  network: z.object({
    upload: z.number(),
    download: z.number()
  }),
  timestamp: z.number()
})
export type SystemStats = z.infer<typeof SystemStatsSchema>

// ─── Environment Variables ───
export const EnvEntrySchema = z.object({
  key: z.string(),
  value: z.string(),
  comment: z.string().optional(),
  enabled: z.boolean().default(true)
})
export type EnvEntry = z.infer<typeof EnvEntrySchema>
