#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createServer } from './src/server.mjs';

const server=createServer(process.argv[2]);
await server.connect(new StdioServerTransport());
