const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=__dirname+'/../game/', wav=fs.readFileSync(root+'assets/audio/impact-v1.wav');
const sandbox={localStorage:{getItem:()=>null},addEventListener(){},navigator:{},window:{},document:{},matchMedia:()=>({matches:false})};
vm.runInNewContext(fs.readFileSync(root+'js/core.js','utf8').split('const Keys =')[0]+';this.bank=IMPACT_CLIPS;this.audio=Snd',sandbox);
const {audio,bank}=sandbox,played=[];
assert.equal(wav.readUInt32LE(24),24000);
for(const [start,length] of Object.values(bank)){
 const data=wav.subarray(44+start*48,44+(start+length)*48);
 assert.equal(data.length,length*48);
 assert(data.subarray(0,30*48).some(b=>b!==0));
}
let fallback=0;audio.noise=()=>fallback++;audio.tone=()=>{};
audio.hit(.3);assert.equal(fallback,1);
audio.ctx={createBufferSource:()=>({connect(){},playbackRate:{},start(t,s,d){played.push(Object.keys(bank).find(k=>bank[k][0]===Math.round(s*1000)&&bank[k][1]===Math.round(d*1000)))} }),createGain:()=>({connect(){},gain:{}})};
audio.impacts={};audio.punchIndex=0;
audio.hit(.3);audio.hit(.3);audio.hit(1,'ff');audio.hit(1,'fh',3,true);
audio.block();audio.whoosh();audio.thud();audio.thud(true);
audio.on=false;audio.hit(1);audio.block();
assert.deepEqual(played,['jab','cross','kick','heavy','heavy','cross','guard','swing','fall','ko']);
console.log('PASS: sample boundaries, fallback, attack layers, mute and KO');
