import fs from 'node:fs'
let cues=("0 Did you know\n0.68 that Zeus\n1.25 was almost\n2 overthrown\n2.78 by his own\n3.35 family?\n4.31 His wife Hera,\n5.41 his brother\n6.01 Poseidon,\n6.67 and even\n7.08 his daughter\n7.57 Athena\n8.14 secretly plotted\n9.12 against him.\n10.28 Their plan\n10.83 was simple.\n11.79 Bind the king\n12.35 of the gods\n12.86 in chains\n13.55 and take away\n14.21 his power.\n15.4 But there was\n15.96 one thing\n16.51 they hadn't\n16.98 counted on.\n17.97 A sea goddess\n18.88 named Thetis\n19.5 came to his\n19.96 rescue.\n20.81 And she\n21.25 summoned\n21.7 something\n22.11 absolutely\n22.87 terrifying.\n24.1 A giant\n24.85 named Briareus,\n26.01 with fifty heads\n27.04 and a hundred\n27.72 powerful arms.\n29.03 But here's\n29.47 the strangest part.\n30.78 He didn't throw\n31.46 a single punch.\n32.86 He simply\n33.39 sat down\n34 beside Zeus.\n35.08 And the sight\n35.7 of him alone\n36.41 was enough\n36.96 to make three\n37.48 of the most\n37.87 powerful gods\n38.59 in existence\n39.49 abandon\n40.02 their plan.\n40.82 end").split('\n').map(x=>[parseFloat(x),x.slice(x.indexOf(' ')+1)])
const stamp=t=>'0:00:'+t.toFixed(2).padStart(5,'0')
let ass='[Script Info]\nPlayResX: 1080\nPlayResY: 1920\nScriptType: v4.00+\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding\nStyle: Main,Impact,88,&H00FFFFFF,&H00FFFFFF,&H00120C13,&H80000000,0,0,0,0,100,100,1,0,1,7,4,2,80,80,452,1\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n'
let srt=''
function time(t){return '00:00:'+t.toFixed(3).padStart(6,'0').replace('.',',')}
for(let i=0;i<cues.length-1;i++){
 let [a,txt]=cues[i],b=cues[i+1][0]
 let accent=txt.toUpperCase().replace(/\b(ZEUS|HERA|POSEIDON|ATHENA|THETIS|BRIAREUS|FIFTY|HUNDRED|PUNCH|POWER|FAMILY|CHAINS|TERRIFYING|OVERTHROWN|ABANDON|SAT DOWN)\b/g,'{\\c&H4DDCFF&}$1{\\c&HFFFFFF&}')
 ass+='Dialogue: 0,'+stamp(a)+','+stamp(b)+',Main,,0,0,0,,{\\fad(38,24)}'+accent+'\n'
 srt+=(i+1)+'\n'+time(a)+' --> '+time(b)+'\n'+txt+'\n\n'
}
fs.writeFileSync('Captions.ass',ass);fs.writeFileSync('Captions.srt',srt)
fs.writeFileSync('ElevenLabs.txt',cues.slice(0,-1).map(x=>x[1]).join(' '))
const rate=48000,sound=new Float32Array(41*rate),pi=Math.PI
let seed=349
function note(t,len,hz,gain,attack=.01,bend=0,noise=0){
 let low=0
 for(let i=0;i<len*rate;i++){
 let x=i/rate,env=Math.min(x/attack,1)*Math.exp(-3*x/len)*Math.min(1,(len-x)*12)
 seed=seed*16807%2147483647;low=.92*low+.08*(seed/1073741824-1)
 sound[Math.floor(t*rate)+i]+=env*gain*(Math.sin(2*pi*(hz*x+bend*(1-Math.exp(-15*x))))+noise*low)
 }}
for(let t of [.4,4.16,8.08,11.35,15.1,17.68,23.82,26,28.8,33.93,39.3]){note(t,1.68,48,.115,.01,4,2);note(t,.73,83,.048,.03,2)}
for(let t of [9.66,11.59,13,39.27,39.39,39.47])for(let i=0;i<5;i++)note(t+i*.042,.49,717+i*367,.022,.002,0,1.6)
for(let i=0;i<19;i++)note(17.68+i*.303,1.21,[587,880,1175,1318,1760][i%5],.014,.08)
for(let [t,len,f] of [[0,9,73.42],[7,9,65.41],[14,5,55],[17.58,7,98],[23.7,7,49],[30,3,55],[33.9,7,73.42]])for(let mult of [1,1.5,2,3.01])note(t,len,f*mult,.041/mult,.42)
for(let t of [.65,1.24,4.76,5.29,5.81,6.23,7.27,7.72,11.8,12.3,14.48,14.96,39.11,39.59,39.98,40.44]){
 note(t,.24,66,.043,.006,2.4,6)
}
for(let t of [6.1,7.43,10.57,31.41]){
 note(t,.64,52,.107,.01,5,4)
 for(let k of [430,712,1197,1751])note(t,.87,k,.015,.003,0,1.1)
}
for(let t of [.45,4.33,5.59,6.85,10.11,12.02,20.76,21.84,25.66,30.71,32.93]){
 note(t,.83,42,.023,.34,4,15)
}
fs.writeFileSync('score.f32',Buffer.from(sound.buffer))


