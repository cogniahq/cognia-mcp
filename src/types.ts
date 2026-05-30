/**
 * Public types for the Cognia REST v1 API surface used by this MCP server.
 */

export type SourceType =
  | 'EXTENSION'
  | 'BROWSER'
  | 'MANUAL'
  | 'REASONING'
  | 'INTEGRATION'
  | 'DOCUMENT'
  | 'API'

export type MemoryType =
  | 'LOG_EVENT'
  | 'KNOWLEDGE'
  | 'INSIGHT'
  | 'TASK'
  | 'DOCUMENT_CHUNK'

export interface Memory {
  id: string
  title: string | null
  content: string
  url: string | null
  memory_type: MemoryType
  source: string | null
  source_type: SourceType | null
  visibility?: 'PERSONAL' | 'ORGANIZATION'
  created_at: string
}

export interface SearchHitDocument {
  id?: string
  name?: string
  page_number?: number
}

export interface SearchHit {
  id: string
  title?: string | null
  snippet: string
  url?: string | null
  score?: number
  document?: SearchHitDocument
}

export interface SearchResponse {
  data: SearchHit[]
}

export interface ListMemoriesResponse {
  data: Memory[]
  next_cursor: string | null
}

export interface MemoryResponse {
  data: Memory
}

export interface SearchOptions {
  query: string
  limit?: number
}

export type ActionExecutionPolicy = 'draft_first' | 'auto_execute'

export interface ActionRun {
  id: string
  organization_id: string | null
  user_id: string
  source: string
  action_name: string
  status: 'draft' | 'executed' | 'failed' | 'cancelled'
  execution_policy: ActionExecutionPolicy
  mutating: boolean
  requires_confirmation: boolean
  prompt: string | null
  arguments: Record<string, unknown>
  context: Record<string, unknown> | null
  result: Record<string, unknown> | null
  error: string | null
  created_at: string
  updated_at: string
  executed_at: string | null
  cancelled_at: string | null
}

export interface PlanActionOptions {
  prompt?: string
  actionName?: string
  arguments?: Record<string, unknown>
  executionPolicy?: ActionExecutionPolicy
  timeZone?: string
}

export interface PlanActionResponse {
  data: {
    actionRun: ActionRun
    message: string
    executed: boolean
  }
}

export interface ActionRunResponse {
  data: {
    actionRun: ActionRun
  }
}

export interface ListMemoriesOptions {
  cursor?: string | null
  limit?: number
  q?: string
}

export interface UpdateMemoryInput {
  title?: string | null
  content?: string
  url?: string | null
  memory_type?: MemoryType
}

export interface CogniaError extends Error {
  status: number
  code: string
  body?: unknown
  requestId?: string | undefined
}
