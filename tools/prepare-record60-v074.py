from pathlib import Path
R=Path(__file__).resolve().parents[1]
s=(R/'tools/record-speedrun-v073.cjs').read_text('utf8')
s=s.replace("O=path.join(R,'video/eight-speedrun-v073/source')","O=path.join(R,'video/eight-speedrun-v074/source')")
s=s.replace("const stage=Number(","const benchmark=process.argv.includes('--benchmark'),sourceVersion=process.argv.includes('--source-v073')?'v073':'v074';let rawFd,rawName;const stage=Number(",1)
a=s.index('function startEncoder(');b=s.index('app.whenReady()',a)
s=s[:a]+'''function startEncoder(name){
 rawName=name;rawFd=fs.openSync(path.join(O,name+'.h264'),'w');
}
const writeFrame=async data=>{fs.writeSync(rawFd,data);};
async function finish(){
 fs.closeSync(rawFd);rawFd=null;
 encoder=spawn(process.env.VIDEO_FFMPEG,['-y','-hide_banner','-fflags','+genpts','-r','60','-i',path.join(O,rawName+'.h264'),'-an','-c:v','copy','-video_track_timescale','60000','-movflags','+faststart',path.join(O,rawName+'.mp4')],{windowsHide:true});
 encoder.stderr.pipe(fs.createWriteStream(path.join(O,rawName+'-encode.log')));
 await new Promise((resolve,reject)=>{encoder.on('error',reject);encoder.on('exit',c=>c===0?resolve():reject(Error('Remux '+c)))});encoder=null;
}
'''+s[b:]
s=s.replace("if(data.length!==1024*960*4)throw Error('RGBA size');", "if(!data.length)throw Error('Empty encoded packet');")
s=s.replace("'video/eight-speedrun-v073/source/clear'","'video/eight-speedrun-'+sourceVersion+'/source/clear'")
s=s.replace("'/video/eight-speedrun-v073/source/clear'","'/video/eight-speedrun-${sourceVersion}/source/clear'")
s=s.replace("startEncoder('stage'+stage+'-v073',1024,960);","startEncoder('stage'+stage+(benchmark?'-benchmark':'-v074')); ")
needle='  const chunks=[];let block='
setup='''  const encodeCanvas=document.createElement('canvas');encodeCanvas.width=1920;encodeCanvas.height=1080;const encodeContext=encodeCanvas.getContext('2d');encodeContext.fillStyle='#000';encodeContext.fillRect(0,0,1920,1080);encodeContext.imageSmoothingEnabled=true;
  let uploadQueue=Promise.resolve(),encodeError=null,encodedPackets=0;const packetTimes=[];
  const config={codec:'avc1.42002a',width:1920,height:1080,framerate:60,bitrate:10000000,bitrateMode:'variable',latencyMode:'realtime',avc:{format:'annexb'}};
  if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('H264 1080p60 encoding unsupported');
  const videoEncoder=new VideoEncoder({output(chunk){const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);encodedPackets++;packetTimes.push(chunk.timestamp);uploadQueue=uploadQueue.then(async()=>{const r=await fetch('/frame',{method:'POST',body:new Blob([data])});if(!r.ok)throw Error('Encoded packet upload failed');});},error(e){encodeError=String(e);}});videoEncoder.configure(config);
'''
assert s.count(needle)==1;s=s.replace(needle,setup+needle)
s=s.replace('for(let f=0;f<route.inputs.length;f++){','for(let f=0;f<Math.min(route.inputs.length,${benchmark?600:1000000});f++){')
s=s.replace('if(f%2===0){','if(true){')
old="const response=await fetch('/frame',{method:'POST',body:new Blob([ctx.getImageData(0,0,1024,960).data])});if(!response.ok)throw Error('Frame upload failed');outputFrames++;captureEndFrame=f+2;"
new="encodeContext.drawImage(screen,384,0,1152,1080);const vf=new VideoFrame(encodeCanvas,{timestamp:Math.round(outputFrames*1e6/60)});videoEncoder.encode(vf,{keyFrame:outputFrames%120===0});vf.close();outputFrames++;captureEndFrame=f+1;while(videoEncoder.encodeQueueSize>6){if(encodeError)throw Error(encodeError);await new Promise(r=>setTimeout(r,0));}if(outputFrames%60===0)await uploadQueue;"
assert s.count(old)==1;s=s.replace(old,new)
s=s.replace('  chunks.push(block.slice(0,used));',"  await videoEncoder.flush();await uploadQueue;videoEncoder.close();if(encodeError)throw Error(encodeError);if(encodedPackets!==outputFrames)throw Error('Video encoder dropped frames '+encodedPackets+'/'+outputFrames);for(let i=0;i<packetTimes.length;i++)if(packetTimes[i]!==Math.round(i*1e6/60))throw Error('Video timestamp mismatch '+i);\n  chunks.push(block.slice(0,used));")
s=s.replace("build:'v073'","build:'v074',encodedPackets,packetTimes,benchmark:${benchmark},captureMethod:'WebCodecs H264 AnnexB, every native frame'")
s=s.replace("  return {build:","  if(!${benchmark}){for(let i=0;i<nes.cpu.mem.length;i++)if(nes.cpu.mem[i]!==route.state.cpu.mem[i])throw Error('Native CPU memory differs from audited route at '+i);}\n  return {nativeCpuMatched:!${benchmark},build:")
s=s.replace('fps:30,','fps:60,')
s=s.replace("`stage${stage}-recording.json`","`stage${stage}-${benchmark?'benchmark':'recording'}.json`")
s=s.replace("if(!result.completed)throw Error('Stage did not clear');","if(!benchmark&&!result.completed)throw Error('Stage did not clear');")
s=s.replace('seconds:result.outputFrames/30','seconds:result.outputFrames/60')
s=s.replace("}catch(e){fs.writeFileSync", "}catch(e){if(rawFd){fs.closeSync(rawFd);rawFd=null;}fs.writeFileSync")
(R/'tools/record-speedrun-v074.cjs').write_text(s,encoding='utf8')
print('Prepared native 60fps recorder with ordered encoded-packet checks.')
