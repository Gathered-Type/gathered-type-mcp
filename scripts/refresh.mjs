// Read public Git objects only. Never run an upstream launcher or import upstream code.
import {readFile,rename,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {buildFiles,guides,names,repository} from '../src/guides.mjs';

const sha=/^[a-f0-9]{40}$/;
const markers={
  blog:['src/globals/SiteSettings.ts','readerTheme'],
  shop:['src/server/storefront-localization.ts','SHOP_STOREFRONT_LOCALES'],
  marketing:['page-studio/public/studio-language.mjs','studio-es.mjs'],
  insights:['src/config/identity.ts','INSIGHTS_ORGANIZATION'],
  'daily-devotional':['web/lib/site-config.ts','SITE_LOGO'],
  sastra:['components/settings/workspace-settings-form.tsx','Document logo'],
};

export function launcherFacts(readme,launcher,runner) {
  const section=readme.split('## Optional local trial\n')[1]?.split('\n## ')[0]||'';
  const requirements=section.match(/^Use a fresh public clone with Node\.js (\d+\.\d+\.\d+), Docker Compose v2 and ((?:npm and )?pnpm \d+\.\d+\.\d+|Python \d+\.\d+ or later|access to the released container image)\.$/m);
  const commands=section.match(/^```sh\nnode setup\.mjs check\n(node setup\.mjs start [^\n]+)\n```$/m);
  if(!requirements||!commands)throw Error('Review the local trial requirements or command format in setup/README.md.');
  const firstStart=commands[1];
  const flags=firstStart.slice('node setup.mjs start '.length);
  const args=flags.match(/--(?:email=owner@example\.org|name="Sample Press"|locale=[a-z]{2}|timezone=[A-Za-z]+\/[A-Za-z_]+)/g);
  if(!args||args.join(' ')!==flags)throw Error('Review unfamiliar local trial arguments.');
  const options=launcher.match(/options:\s*\[([^\]]*)\]/)?.[1]||'';
  for(const flag of args) {
    const [name,value]=flag.slice(2).split('=');
    if(!options.includes("'"+name+"'"))throw Error('Launcher no longer accepts --'+name+'.');
    if(name==='locale'&&!launcher.match(/locales:\s*\[([^\]]*)\]/)?.[1].includes("'"+value+"'"))
      throw Error('Review the demo locale.');
  }
  for(const command of ['check','start','verify','stop']) {
    if(!section.includes('node setup.mjs '+command)||!runner.includes("'"+command+"'"))
      throw Error('Review setup.mjs '+command+' in the trial guide and runner.');
  }
  return {prerequisites:['Node.js '+requirements[1],'Docker Compose v2',requirements[2]],firstStart};
}

async function get(url) {
  const headers={'User-Agent':'Gathered-Type-guide-check'};
  if(url.startsWith('https://api.github.com/')&&process.env.GITHUB_TOKEN)
    headers.authorization='Bearer '+process.env.GITHUB_TOKEN;
  const response=await fetch(url,{headers,redirect:'error',signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw Error('HTTP '+response.status+' reading '+url);
  return response;
}
export async function inspect(app,read=get) {
  const slug=new URL(repository(app)).pathname;
  const api='https://api.github.com/repos'+slug;
  const {sha:revision,commit}=await (await read(api+'/commits/main')).json();
  if(!sha.test(revision)||!sha.test(commit.tree.sha))throw Error('Missing Git revision.');
  const tree=await (await read(api+'/git/trees/'+commit.tree.sha+'?recursive=1')).json();
  if(tree.truncated)throw Error('Incomplete source tree. Check upstream manually.');
  const blobs=new Map(tree.tree.filter(f=>f.type==='blob'&&f.mode.startsWith('100')).map(f=>[f.path,f.sha]));
  const files={};
  for(const file of new Set([...buildFiles,...guides[app].docs])) {
    if(!sha.test(blobs.get(file)))throw Error('Review moved or missing source '+file);
    files[file]=blobs.get(file);
  }
  const [code,marker]=markers[app];
  const [readme,launcher,runner,feature]=await Promise.all(['setup/README.md','setup.mjs','setup/runner.mjs',code].map(async path=>{
    const res=await read('https://raw.githubusercontent.com'+slug+'/'+revision+'/'+path);
    const bytes=Buffer.from(await res.arrayBuffer());
    const hash=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
    if(hash!==files[path])throw Error('Source mismatch at '+path);
    return bytes.toString('utf8').replaceAll('\r\n','\n');
  }));
  if(!feature.includes(marker))throw Error('Review changed setting in '+code);
  return {revision,...launcherFacts(readme,launcher,runner),files};
}

export async function refresh(previous,inspectApp=inspect) {
  const next={},changes=[],errors=[];
  for(const app of Object.keys(names)) {
    try {
      const entry=await inspectApp(app);
      next[app]=entry;
      const old=previous[app];
      if(JSON.stringify(old)===JSON.stringify(entry))continue;
      const files=Object.keys(entry.files).filter(file=>old?.files[file]!==entry.files[file]);
      const link=old?repository(app)+'/compare/'+old.revision+'...'+entry.revision:repository(app)+'/tree/'+entry.revision;
      changes.push('- ['+names[app]+']('+link+') — '+(files.length?'check '+files.join(', '):'review changes outside cited files'));
    } catch(error) {errors.push('- '+names[app]+': '+error.message);}
  }
  return {next,changes,errors};
}

if(import.meta.main) {
  const path=new URL('../src/references.json',import.meta.url);
  const {next,changes,errors}=await refresh(JSON.parse(await readFile(path,'utf8')));
  const report=[...changes,...errors].join('\n')||'All six guide revisions and launcher checks are current.';
  console.log(report);
  if(process.env.GITHUB_STEP_SUMMARY)await writeFile(process.env.GITHUB_STEP_SUMMARY,report+'\n',{flag:'a'});
  if(errors.length)process.exitCode=1;
  else if(changes.length) {
    if(process.argv.includes('--write')) {
      const temp=new URL(path.href+'.tmp');
      await writeFile(temp,JSON.stringify(next,null,2)+'\n');
      await rename(temp,path);
    } else process.exitCode=1;
  }
}
