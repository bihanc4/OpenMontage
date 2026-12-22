import {execFileSync as run} from 'node:child_process'
import {existsSync} from 'node:fs'
process.chdir(import.meta.dirname)
const probe=file=>Number(run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',file]))
for(const f of ['voice.mp3','visual.mp4'])if(!existsSync(f))throw Error('Missing '+f)
if(!(Math.abs(probe('voice.mp3')-probe('visual.mp4'))<.05))throw Error('Check voice and visual durations')
run(process.execPath,['finish.mjs'],{stdio:'inherit'})
const ff=(...args)=>run('ffmpeg',['-y','-loglevel','error',...args],{stdio:'inherit'})
const input=['-i','visual.mp4','-i','voice.mp3'],audio=['-c:a','aac','-b:a','192k','-movflags','+faststart']
ff(...input,'-map','0:v','-map','1:a','-c:v','copy',...audio,'Clean.mp4')
ff(...input,'-f','f32le','-ar','48000','-i','score.f32','-filter_complex','[1:a][2:a]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89:latency=1[a];[0:v]ass=Captions.ass[v]','-map','[v]','-map','[a]','-c:v','libx264','-crf','16','-preset','veryfast','-threads','8',...audio,'CinemaFlow.mp4')
ff('-i','CinemaFlow.mp4','-vf','fps=1,scale=144:256,tile=7x'+Math.ceil(probe('CinemaFlow.mp4')/7),'-frames:v','1','QA.jpg')
run('ffprobe',['-v','error','-show_entries','stream=duration,nb_frames,width,height,r_frame_rate','CinemaFlow.mp4'],{stdio:'inherit'})
