import { initTRPC } from '@trpc/server'
import { z } from 'zod'
import * as git from './git'
import * as project from './project'
import * as db from './db'
import * as api from './api'
import * as diff from './diff'
import * as log from './log'
import * as docker from './docker'
import * as ssh from './ssh'
import * as snippets from './snippets'
import * as format from './format'
import * as perf from './perf'
import * as env from './env'
import type {
  GitLogInput, GitDiffInput,
  DbConnectInput, DbQueryInput,
  ApiRequestInput,
  SshConnectInput,
  FormatProcessInput
} from '../../../shared/types'

const t = initTRPC.create()

export const appRouter = t.router({
  // ─── Git ───
  'git:open-repo': t.procedure
    .input(z.object({ repoPath: z.string().optional() }).optional())
    .query(async ({ input }) => git.openRepo(input?.repoPath)),

  'git:get-log': t.procedure
    .input(z.custom<GitLogInput>())
    .query(async ({ input }) => git.getLog(input)),

  'git:get-branches': t.procedure
    .input(z.object({ repoPath: z.string() }))
    .query(async ({ input }) => git.getBranches(input.repoPath)),

  'git:get-diff': t.procedure
    .input(z.custom<GitDiffInput>())
    .query(async ({ input }) => git.getDiff(input)),

  'git:get-stashes': t.procedure
    .input(z.object({ repoPath: z.string() }))
    .query(async ({ input }) => git.getStashes(input.repoPath)),

  'git:get-status': t.procedure
    .input(z.object({ repoPath: z.string() }))
    .query(async ({ input }) => git.getStatus(input.repoPath)),

  // ─── Project ───
  'project:open': t.procedure
    .input(z.object({ projectPath: z.string().optional() }).optional())
    .query(async ({ input }) => project.openProject(input?.projectPath)),

  'project:get-stats': t.procedure
    .input(z.object({ projectPath: z.string() }))
    .query(async ({ input }) => project.getStats(input.projectPath)),

  'project:get-dependencies': t.procedure
    .input(z.object({ projectPath: z.string() }))
    .query(async ({ input }) => project.getDependencies(input.projectPath)),

  'project:get-todos': t.procedure
    .input(z.object({ projectPath: z.string() }))
    .query(async ({ input }) => project.getTodos(input.projectPath)),

  // ─── Database ───
  'db:connect': t.procedure
    .input(z.custom<DbConnectInput>())
    .mutation(async ({ input }) => db.dbConnect(input)),

  'db:disconnect': t.procedure
    .input(z.object({ connectionId: z.string() }))
    .mutation(async ({ input }) => db.dbDisconnect(input)),

  'db:get-tables': t.procedure
    .input(z.object({ connectionId: z.string() }))
    .query(async ({ input }) => db.dbGetTables(input)),

  'db:get-schema': t.procedure
    .input(z.object({ connectionId: z.string(), table: z.string() }))
    .query(async ({ input }) => db.dbGetSchema(input)),

  'db:query': t.procedure
    .input(z.custom<DbQueryInput>())
    .mutation(async ({ input }) => db.dbQuery(input)),

  // ─── API Client ───
  'api:send-request': t.procedure
    .input(z.custom<ApiRequestInput>())
    .mutation(async ({ input }) => api.sendApiRequest(input)),

  // ─── Diff ───
  'diff:compare-files': t.procedure
    .input(z.object({ leftPath: z.string(), rightPath: z.string(), ignoreWhitespace: z.boolean().optional() }))
    .query(async ({ input }) => diff.compareFiles(input.leftPath, input.rightPath, input.ignoreWhitespace)),

  'diff:compare-dirs': t.procedure
    .input(z.object({ leftPath: z.string(), rightPath: z.string() }))
    .query(async ({ input }) => diff.compareDirs(input.leftPath, input.rightPath)),

  // ─── Log ───
  'log:open': t.procedure
    .input(z.object({ filePath: z.string() }))
    .query(async ({ input }) => log.openLogFile(input.filePath)),

  'log:get-lines': t.procedure
    .input(z.object({ filePath: z.string(), offset: z.number(), limit: z.number() }))
    .query(async ({ input }) => log.getLogLines(input.filePath, input.offset, input.limit)),

  'log:search': t.procedure
    .input(z.object({ filePath: z.string(), query: z.string(), isRegex: z.boolean().optional(), caseSensitive: z.boolean().optional() }))
    .query(async ({ input }) => log.searchLog(input.filePath, input.query, input.isRegex, input.caseSensitive)),

  // ─── Docker ───
  'docker:get-containers': t.procedure
    .input(z.void())
    .query(async () => docker.getContainers()),

  'docker:container-action': t.procedure
    .input(z.object({ id: z.string(), action: z.enum(['start', 'stop', 'restart', 'remove', 'pause', 'unpause']) }))
    .mutation(async ({ input }) => docker.containerAction(input.id, input.action)),

  'docker:get-images': t.procedure
    .input(z.void())
    .query(async () => docker.getImages()),

  'docker:get-volumes': t.procedure
    .input(z.void())
    .query(async () => docker.getVolumes()),

  // ─── SSH ───
  'ssh:connect': t.procedure
    .input(z.custom<SshConnectInput>())
    .mutation(async ({ input }) => ssh.sshConnect(input)),

  'ssh:disconnect': t.procedure
    .input(z.object({ sessionId: z.string() }))
    .mutation(async ({ input }) => ssh.sshDisconnect(input.sessionId)),

  'ssh:execute': t.procedure
    .input(z.object({ sessionId: z.string(), command: z.string() }))
    .mutation(async ({ input }) => ssh.sshExecute(input.sessionId, input.command)),

  // ─── Snippets ───
  'snippets:list': t.procedure
    .input(z.object({ tag: z.string().optional(), search: z.string().optional() }))
    .query(async ({ input }) => snippets.listSnippets(input.tag, input.search)),

  'snippets:save': t.procedure
    .input(z.any())
    .mutation(async ({ input }) => snippets.saveSnippet(input)),

  'snippets:delete': t.procedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => snippets.deleteSnippet(input.id)),

  // ─── Formatter ───
  'format:process': t.procedure
    .input(z.custom<FormatProcessInput>())
    .mutation(async ({ input }) => format.formatProcess(input)),

  'format:validate': t.procedure
    .input(z.object({ content: z.string(), format: z.enum(['json', 'yaml', 'xml']) }))
    .mutation(async ({ input }) => format.validateFormat(input.content, input.format)),

  // ─── Performance ───
  'perf:get-system-stats': t.procedure
    .input(z.void())
    .query(async () => perf.getSystemStats()),

  // ─── Environment ───
  'env:read-file': t.procedure
    .input(z.object({ filePath: z.string() }))
    .query(async ({ input }) => env.readEnvFile(input.filePath)),

  'env:write-file': t.procedure
    .input(z.object({ filePath: z.string(), entries: z.array(z.any()) }))
    .mutation(async ({ input }) => env.writeEnvFile(input.filePath, input.entries)),

  'env:generate-value': t.procedure
    .input(z.object({ type: z.enum(['uuid', 'random-hex', 'base64', 'jwt-secret']), length: z.number().optional() }))
    .mutation(async ({ input }) => env.generateValue(input.type, input.length))
})

export type AppRouter = typeof appRouter
