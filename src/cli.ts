#!/usr/bin/env node
/**
 * cognia-mcp CLI.
 *
 *   cognia-mcp                Start the MCP server over stdio.
 *   cognia-mcp init           Print Claude Desktop / Cursor / Zed configs.
 *   cognia-mcp --help         Show usage.
 *
 * Env (server mode):
 *   COGNIA_API_KEY     Cognia API key (ck_live_... or ck_test_...).
 *   COGNIA_BASE_URL    Default https://api.cogniahq.tech.
 *   COGNIA_TIMEOUT_MS  Per-request timeout, default 30000.
 */
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { createCogniaMcpServer } from './server.js'
import { DEFAULT_BASE_URL } from './client.js'

const HELP = `cognia-mcp - End-to-end encrypted memory for MCP clients.

Usage:
  cognia-mcp                    Start the MCP server over stdio.
  cognia-mcp init [API_KEY]     Print client config snippets.
  cognia-mcp --help, -h         Show this message.
  cognia-mcp --version, -v      Print the version.

Env (server mode):
  COGNIA_API_KEY                Required. Cognia API key.
  COGNIA_BASE_URL               Default ${DEFAULT_BASE_URL}.
  COGNIA_TIMEOUT_MS             Per-request timeout in ms (default 30000).

Get an API key at https://cogniahq.tech/settings/api-keys
`

const VERSION = '0.1.0'

async function runServer(): Promise<void> {
  const apiKey = process.env.COGNIA_API_KEY
  if (!apiKey) {
    process.stderr.write(
      'cognia-mcp: COGNIA_API_KEY environment variable is required.\n' +
        'Generate one at https://cogniahq.tech/settings/api-keys\n' +
        'Or run `cognia-mcp init` to print client config snippets.\n',
    )
    process.exit(1)
  }

  const baseUrl = process.env.COGNIA_BASE_URL
  const timeoutMs = process.env.COGNIA_TIMEOUT_MS
    ? Number(process.env.COGNIA_TIMEOUT_MS)
    : undefined

  const server = createCogniaMcpServer({
    apiKey,
    ...(baseUrl ? { baseUrl } : {}),
    ...(timeoutMs ? { timeoutMs } : {}),
  })

  const transport = new StdioServerTransport()
  await server.connect(transport)

  process.stderr.write('cognia-mcp: ready (stdio)\n')
}

function runInit(apiKeyArg: string | undefined): void {
  const key = apiKeyArg ?? process.env.COGNIA_API_KEY ?? 'YOUR_COGNIA_API_KEY'

  const claudeConfig = {
    mcpServers: {
      cognia: {
        command: 'npx',
        args: ['-y', '@cogniahq/mcp'],
        env: { COGNIA_API_KEY: key },
      },
    },
  }

  const cursorConfig = {
    mcpServers: {
      cognia: {
        command: 'npx',
        args: ['-y', '@cogniahq/mcp'],
        env: { COGNIA_API_KEY: key },
      },
    },
  }

  const zedConfig = {
    context_servers: {
      cognia: {
        command: { path: 'npx', args: ['-y', '@cogniahq/mcp'] },
        env: { COGNIA_API_KEY: key },
      },
    },
  }

  const out = (label: string, path: string, body: unknown): void => {
    process.stdout.write(`\n# ${label}\n# Path: ${path}\n`)
    process.stdout.write(JSON.stringify(body, null, 2))
    process.stdout.write('\n')
  }

  process.stdout.write(
    '# cognia-mcp init\n# Paste the relevant block into your MCP client config.\n',
  )
  if (!apiKeyArg && !process.env.COGNIA_API_KEY) {
    process.stdout.write(
      '# Get your API key at https://cogniahq.tech/settings/api-keys\n',
    )
  }

  out(
    'Claude Desktop',
    process.platform === 'darwin'
      ? '~/Library/Application Support/Claude/claude_desktop_config.json'
      : process.platform === 'win32'
        ? '%APPDATA%\\Claude\\claude_desktop_config.json'
        : '~/.config/Claude/claude_desktop_config.json',
    claudeConfig,
  )

  out('Cursor', '~/.cursor/mcp.json (or .cursor/mcp.json in your repo)', cursorConfig)

  out(
    'Zed',
    '~/.config/zed/settings.json (under context_servers)',
    zedConfig,
  )

  process.stdout.write(
    '\nAfter saving the config, restart the client. The Cognia tools (cognia_search, cognia_get_memory, ...) will be available.\n',
  )
}

async function main(): Promise<void> {
  const args = process.argv.slice(2)
  const first = args[0]

  if (first === '--help' || first === '-h' || first === 'help') {
    process.stdout.write(HELP)
    return
  }
  if (first === '--version' || first === '-v') {
    process.stdout.write(`${VERSION}\n`)
    return
  }
  if (first === 'init') {
    runInit(args[1])
    return
  }
  if (first && first.startsWith('-')) {
    process.stderr.write(`cognia-mcp: unknown flag: ${first}\n\n${HELP}`)
    process.exit(1)
  }

  await runServer()
}

main().catch((error) => {
  process.stderr.write(
    `cognia-mcp: fatal: ${error instanceof Error ? error.message : String(error)}\n`,
  )
  process.exit(1)
})
