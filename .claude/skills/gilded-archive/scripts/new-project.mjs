import {cpSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
const to=process.argv[2]
if(!to) throw Error('Supply a fresh project folder')
const dir=resolve(to)
mkdirSync(dir)
cpSync(new URL('../assets/cinemaflow/', import.meta.url),dir,{recursive:true,force:false,errorOnExist:false})
console.log(dir)

