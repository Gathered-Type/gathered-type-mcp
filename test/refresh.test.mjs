import test from 'node:test';
import assert from 'node:assert/strict';
import {launcherFacts,refresh,inspect} from '../scripts/refresh.mjs';
import references from '../src/references.json' with {type:'json'};

const readme=['## Optional local trial','Use a fresh public clone with Node.js 25.1.2, Docker Compose v2 and pnpm 10.34.9.',
  '```sh','node setup.mjs check','node setup.mjs start --locale=en','```','node setup.mjs verify and node setup.mjs stop'].join('\n');
const launcher="options: ['locale'], locales: ['en']";
const runner="['check','start','stop','verify']";

test('read versioned launcher facts, refuse unfamiliar commands and unsupported flags',()=>{
  const facts=launcherFacts(readme,launcher,runner);
  assert.equal(facts.prerequisites[0],'Node.js 25.1.2');
  assert.equal(facts.firstStart,'node setup.mjs start --locale=en');
  for(const flag of ['--locale=fr','--deploy','--locale=en && echo test','--email=owner@example.org'])
    assert.throws(()=>launcherFacts(readme.replace('--locale=en',flag),launcher,runner));
  assert.throws(()=>launcherFacts(readme,launcher,''));
});

test('even code-only changes outside cited paths are reported alongside failed checks',async()=>{
  const next=structuredClone(references);
  next.shop.revision='0'.repeat(40);
  next.insights.files['setup.mjs']='1'.repeat(40);
  const {changes,errors}=await refresh(references,async app=>{
    if(app==='blog')throw Error('Missing settings');
    return next[app];
  });
  assert.equal(changes.length,2);
  assert.match(changes[0],/outside cited files/);
  assert.match(changes[1],/setup.mjs/);
  assert.deepEqual(errors,['- Blog: Missing settings']);
  assert.deepEqual((await refresh(references,async app=>references[app])).changes,[]);
});

test('incomplete snapshots and missing references fail closed',async()=>{
  const sha=references.shop.revision;
  for(const truncated of [true,false]){
    const read=async url=>Response.json(url.endsWith('/commits/main')?{sha,commit:{tree:{sha}}}:{tree:[],truncated});
    await assert.rejects(inspect('shop',read),truncated?/Incomplete/:/missing source/);
  }
});
