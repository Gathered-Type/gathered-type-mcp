import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { z } from 'zod';
import { appGuide, names } from './guides.mjs';

// Only the authenticated host chooses the app and attaches read capabilities.
// Local clients get guides without any connection to hosted installations.
export function createServer(app,{connection,health,backupDates,scope}={}) {
  if(!Object.hasOwn(names,app))throw new Error('Choose a supported app.');
  const server=new McpServer({name:connection?'gathered-type-cloud':'gathered-type',title:connection?'Gathered Type Cloud':'Gathered Type',version:'1.0.0'},{
    instructions:'One selected app. Check the public reference revision against the installed version. Never request secrets or private content. These tools cannot edit, deploy, send messages, change billing or restore data.',
  });
  function tool(name,title,description,shape,run) {
    server.registerTool(name,{title,description,inputSchema:z.strictObject(shape),
      annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false},
      ...(scope?{_meta:{securitySchemes:[{type:'oauth2',scopes:[scope]}]}}:{})},args=>{
      const structuredContent=run(args);
      return {structuredContent,content:[{type:'text',text:JSON.stringify(structuredContent)}]};
    });
  }
  if(connection)tool('cloud_connection','Check connection','Identify the connected app, approved fields and expiry. No account or site identifiers.',{},()=>({
    app:names[app],expires:connection.expires,permissions:{health:!!health,history:!!health&&!!connection.history,backupDates:!!backupDates},
    manage:'Cloud dashboard → AI help → Active keys. Reconnect to change permissions or renew.'}));
  tool('local_build','Plan a local build','Get prerequisites, local demo commands, verification and stop steps for this app. Runs nothing.',{},()=>appGuide(app,'build'));
  tool('customization_guide','Find a setting','Get app-specific settings, public source references, preview tests and rollback steps.',
    {topic:z.enum(['appearance','language','workflow'])},({topic})=>appGuide(app,'customize',topic));
  tool('troubleshoot','Troubleshoot this app','Get app-specific troubleshooting and the latest scheduled health evidence if shared. Does not probe the site.',{},()=>({
    ...appGuide(app,'troubleshoot'),...(connection?{
      health:health?health():{status:'not shared',next:'Reconnect with health checks if needed.'},
      support:'If the problem persists, draft the symptom, UTC time and steps tried for the owner to review in Dashboard → Support. Omit private details.',
    }:{})}));
  if(backupDates)tool('backup_dates','Compare backup dates','Read backup status and available dates. Optionally find the closest point strictly before an incident. No files or restore access.',
    {before:z.iso.datetime({offset:true}).optional().describe('Incident timestamp including Z or UTC offset')},({before})=>backupDates(before));
  return server;
}

export async function handleRequest(request,app,capabilities,parsedBody) {
  const server=createServer(app,capabilities);
  const transport=new WebStandardStreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true});
  try {
    await server.connect(transport);
    return await transport.handleRequest(request,{parsedBody});
  } finally {await server.close();}
}
