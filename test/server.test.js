import test from 'node:test'
import assert from 'node:assert/strict'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { createServer } from '../index.js'

test('stdio handshake and discovery', async t => {
  const client = new Client({name: 'fixture', version: '1'})
  t.after(() => client.close())
  await client.connect(new StdioClientTransport({
    command: process.execPath, args: ['index.js'], env: {GEOVERIO_API_KEY: 'fixture'}
  }))
  assert.equal((await client.listTools()).tools.length, 4)
})
test('dispatches all tools and limits error output', async t => {
  const [a,b] = InMemoryTransport.createLinkedPair()
  const client = new Client({name: 'fixture', version: '1'})
  const echo = (...args) => args
  const server = createServer({ip: {lookup: echo}, address: {autocomplete: echo},
    tax: {lookup: x => { if (x === 'fail') throw Error('private'); return x }},
    payroll: {quick: echo}})
  t.after(async () => {await client.close(); await server.close()})
  await server.connect(a)
  await client.connect(b)
  const run = (name, args) => client.callTool({name, arguments: args})
  for (const [name, args, expected] of [
    ['ip_lookup',{ip:'8.8.8.8'},['8.8.8.8']],
    ['sales_tax',{address:'95928'},'95928'],
    ['address_autocomplete',{query:'100 Main'},['100 Main',{limit:5}]],
    ['paycheck_preview',{gross:2000,state:'TX'},[2000,'TX']]
  ]) assert.deepEqual(JSON.parse((await run(name,args)).content[0].text),expected)
  assert.equal((await run('ip_lookup',{ip:'bad'})).isError,true)
  assert.doesNotMatch((await run('sales_tax',{address:'fail'})).content[0].text,/private/)
})
