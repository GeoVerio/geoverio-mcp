# GeoVerio MCP server

Run a local stdio server for four read-only tools. Node.js 20 or newer is required.

```sh
git clone --branch v0.1.1 https://github.com/GeoVerio/geoverio-mcp.git
cd geoverio-mcp
npm ci --ignore-scripts
npm test
```

Configure a compatible desktop client to start the server. Replace the example path with your absolute path. Supply GEOVERIO_API_KEY in the process environment through your client's secret settings. Do not put the actual key in a shared configuration.

```json
{
  "mcpServers": {
    "geoverio": {
      "command": "node",
      "args": ["/absolute/path/to/geoverio-mcp/index.js"]
    }
  }
}
```

| Tool | Example input |
| --- | --- |
| ip_lookup | `{"ip":"8.8.8.8"}` |
| address_autocomplete | `{"query":"100 Main St","limit":3}` |
| sales_tax | `{"address":"95928"}` |
| paycheck_preview | `{"gross":2000,"state":"TX"}` |

The client controls when tools run. Require confirmation before sending personal data or incurring usage. Inputs go to GeoVerio over HTTPS. This server does not open a network listener. Tests start the server and exercise local fixtures only.

## Usage

[Create a project](https://www.geoverio.com/register?utm_source=github&utm_medium=referral&utm_campaign=geoverio-mcp) and keep the key on the server. Requests use the project's allowance. Confirm a suggested address before using it. Treat location, tax and paycheck results as estimates. Avoid logging addresses, pay details and credentials.

[API reference](https://www.geoverio.com/docs) · [Guides](https://www.geoverio.com/guides/) · [Plans](https://www.geoverio.com/pricing)

## License

[MIT](LICENSE)
