import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import http from 'node:http'
import {once} from 'node:events'
process.chdir(import.meta.dirname)
const args=process.argv.slice(2),full=args[0]==='full'
const duration=fs.existsSync('voice.mp3')?Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0','voice.mp3'])):40.829375
if(!Number.isFinite(duration)||duration<=0)throw Error('Check narration')
const frames=Math.ceil(duration*30)
const times=full?Array.from({length:frames},(_,i)=>i/30):args.length?args.map(Number):[1,4.93,7.5,10.6,19.5,25.5,31.6,34,40].filter(t=>t<duration)
if(times.some(n=>!Number.isFinite(n)||n<0||n>=duration)) throw Error('Preview time outside narration')
const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(x=>x&&fs.existsSync(x))
if(!executablePath)throw Error('Set CHROME_PATH to a local Chrome or Chromium browser executable')
const server=http.createServer((req,res)=>{
 if(req.url==='/favicon.ico')return res.writeHead(204).end()
 if(req.url.startsWith('/?'))return res.end('<script type=importmap>{"imports":{"three":"/three.module.js"}}</script><script type="module" src="scene.js"></script>')
 if(!['/RoundedBoxGeometry.js','/OBB.js','/three.module.js','/three.core.js','/scene.js'].includes(req.url))return res.writeHead(404).end()
 res.setHeader('Content-Type','text/javascript');res.end(fs.readFileSync('.'+req.url))
})
let browser,out
try{
 server.listen(0,'127.0.0.1');await once(server,'listening')
 browser=await puppeteer.launch({executablePath,headless:true,args:process.platform==='win32'?['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']:['--enable-gpu']})
 const p=await browser.newPage()
 p.on('console',m=>console.log(m.text()));p.on('pageerror',console.error)
 await p.goto('http://127.0.0.1:'+server.address().port+'/?w='+(full?1080:360))
 await p.waitForFunction('window.frame',{timeout:20000})
 const hits=await p.evaluate(n=>window.checkFit(n),frames)
 console.log('Frames checked',frames,'Intersections',hits.length,hits.slice(0,3))
 if(full&&hits.length)throw Error('Resolve collisions before full export')
 let done
 if(full){
 out=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-threads','5','visual.mp4'],{stdio:['pipe','inherit','inherit']})
 done=once(out,'close')
 }
 for(const t of times){
 const data=await p.evaluate(t=>window.frame(t),t)
 const buf=Buffer.from(data.split(',')[1],'base64')
 if(full){if(!out.stdin.write(buf))await once(out.stdin,'drain');if(Number.isInteger(t))console.log(t)}
 else fs.writeFileSync('test'+t+'.jpg',buf)
 }
 if(full){out.stdin.end();if((await done)[0])throw Error('FFmpeg failed')}
}finally{out?.stdin?.end();await browser?.close();server.close()}
