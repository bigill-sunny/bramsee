import assert from 'node:assert/strict';
import {transientFailure,deployWithRetry} from '../scripts/deploy-with-retry.mjs';
for(const message of ['503 Service Unavailable no healthy upstream','502 Bad Gateway','429 Too Many Requests','fetch failed','ECONNRESET'])assert.equal(transientFailure(message),true);
for(const message of ['Authentication error 10000','403 Forbidden','7403 account not authorized','Invalid configuration','Missing binding'])assert.equal(transientFailure(message),false);
let calls=0,waits=[];assert.equal(await deployWithRetry(async()=>++calls<3?{code:1,output:'503 no healthy upstream'}:{code:0,output:''},{wait:async ms=>waits.push(ms),log:()=>{}}),0);assert.equal(calls,3);assert.deepEqual(waits,[15000,30000]);
calls=0;assert.equal(await deployWithRetry(async()=>{calls++;return {code:1,output:'503 no healthy upstream'}},{wait:async()=>{},log:()=>{}}),1);assert.equal(calls,4);
calls=0;await deployWithRetry(async()=>{calls++;return {code:1,output:'403 Forbidden'}},{wait:async()=>{throw Error('Must not wait')},log:()=>{}});assert.equal(calls,1);
console.log('Deployment retry tests passed: transient recovery, capped backoff and immediate stop for permission/configuration errors.');
