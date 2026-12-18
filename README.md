# my-mcp-app

Next.js app that connects to an MCP server from server-side code (secret stays off the browser).

## Run
cp .env.example .env.local   # then put your real MCP_SERVER_URL
npm install
npm run dev

## Deploy
Push to GitHub, import in Vercel, add env var MCP_SERVER_URL.
