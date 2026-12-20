import {readdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const files=readdirSync('tests').filter(f=>f.endsWith('.cjs')&&f!=='harness.cjs').sort();
for(const file of files){const result=spawnSync(process.execPath,['tests/'+file],{stdio:'inherit'});if(result.status!==0)process.exit(result.status||1);}
console.log('All '+files.length+' test suites passed.');
