#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { pathToFileURL } from 'node:url'
import { realpathSync } from 'node:fs'
import { z } from 'zod'
import { GeoVerio, GeoVerioError } from './client.js'

export function createServer(client = new GeoVerio()) {
  const server = new McpServer({name: 'geoverio', version: '0.1.0'})
  function tool(name, description, inputSchema, action) {
    server.registerTool(name, {
      description: description + ' Sends the supplied values to GeoVerio and uses API quota.',
      inputSchema,
      annotations: {readOnlyHint: true, openWorldHint: true}
    }, async input => {
      try {
        const value = await action(input)
        return {content: [{type: 'text', text: JSON.stringify(value)}]}
      } catch (error) {
        const text = error instanceof GeoVerioError ? error.message : 'Lookup failed. Check the input.'
        return {isError: true, content: [{type: 'text', text}]}
      }
    })
  }
  const state = z.string().regex(/^[a-zA-Z]{2}$/)
  tool('ip_lookup', 'Return network and approximate location information for an IP address.',
    {ip: z.union([z.ipv4(), z.ipv6()])}, ({ip}) => client.ip.lookup(ip))
  tool('address_autocomplete', 'Suggest US addresses. Confirm the selection with the user.',
    {query: z.string().trim().min(2).max(200), state: state.optional(), limit: z.number().int().min(1).max(20).default(5)},
    ({query, state, limit}) => client.address.autocomplete(query, {state, limit}))
  tool('sales_tax', 'Look up the estimated sales tax rate for a US address or ZIP code.',
    {address: z.string().trim().min(3).max(300)}, ({address}) => client.tax.lookup(address))
  tool('paycheck_preview', 'Estimate a biweekly paycheck using service defaults. Use fictional figures.',
    {gross: z.number().positive(), state}, ({gross, state}) => client.payroll.quick(gross, state))
  return server
}

if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url) {
  try {
    await createServer().connect(new StdioServerTransport())
  } catch {
    console.error('Unable to start GeoVerio. Check GEOVERIO_API_KEY and the stdio transport.')
    process.exitCode = 1
  }
}
