import test from 'node:test';
import assert from 'node:assert/strict';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js';
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import {handleRequest} from '../src/server.mjs';
import {appGuide,names,buildFiles,guides} from '../src/guides.mjs';
import references from '../src/references.json' with {type:'json'};

test('every tool cites a reviewed public revision and relevant implementation',()=>{
  assert.deepEqual(Object.keys(names),Object.keys(references));
  for(const app in names) {
    const {revision,files}=references[app];
    assert.match(revision,/^[a-f0-9]{40}$/);
    assert.deepEqual(Object.keys(files),[...new Set([...buildFiles,...guides[app].docs])]);
    const build=appGuide(app,'build');
    assert.match(build.firstStart,/^node setup\.mjs start /);
    assert.equal(build.changesSinceReview,build.repository+'/compare/'+revision+'...main');
    for(const topic of ['appearance','language','workflow']) {
      const guide=appGuide(app,'customize',topic);
      assert.ok(guide.change && guide.test && guide.rollback);
      assert.ok(guide.sources.some(link=>!link.endsWith('.md')));
      for(const url of [...guide.sources,...build.sources])assert.ok(url.startsWith(build.repository+'/blob/'+revision+'/'));
    }
    assert.ok(appGuide(app,'troubleshoot').check);
  }
  assert.throws(()=>appGuide('constructor','build'));
});

test('the standalone server provides private previews without Cloud capabilities',async t=>{
  const client=new Client({name:'test',version:'1'});
  t.after(()=>client.close());
  await client.connect(new StdioClientTransport({command:process.execPath,args:['stdio.mjs','shop']}));
  const {tools}=await client.listTools();
  assert.deepEqual(tools.map(tool=>tool.name),['local_build','customization_guide','troubleshoot']);
  assert.ok(tools.every(tool=>tool.annotations.readOnlyHint && !tool.annotations.openWorldHint));
  const call=(name,args={})=>client.callTool({name,arguments:args});
  assert.equal((await call('local_build')).structuredContent.firstStart,references.shop.firstStart);
  assert.match((await call('customization_guide',{topic:'language'})).structuredContent.change,/SHOP_STOREFRONT_LOCALES/);
  assert.equal((await call('troubleshoot')).structuredContent.health,undefined);
  assert.ok((await call('troubleshoot',{app:'blog'})).isError);
});

test('HTTP requests get only the capabilities supplied for this app',async t=>{
  const client=new Client({name:'test',version:'1'});
  t.after(()=>client.close());
  const allowed={connection:{expires:'2026-12-01T00:00:00Z',history:false},health:()=>({status:'healthy'})};
  await client.connect(new StreamableHTTPClientTransport(new URL('https://example.org/mcp'),{
    fetch:(url,init)=>init.method==='GET'?new Response(null,{status:405}):handleRequest(new Request(url,init),'blog',allowed),
  }));
  assert.ok(!(await client.listTools()).tools.some(t=>t.name==='backup_dates'));
  const call=async name=>(await client.callTool({name,arguments:{}})).structuredContent;
  assert.deepEqual((await call('cloud_connection')).permissions,{health:true,history:false,backupDates:false});
  assert.deepEqual((await call('troubleshoot')).health,{status:'healthy'});
});
