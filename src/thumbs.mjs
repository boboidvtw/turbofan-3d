import {basic} from './scenes.mjs'
import {parts} from './engine.mjs'
import {save} from './export.mjs'
save(parts.map(([name,en,desc,x,h],i)=>({...basic(),center:[x,0,0],h:[5.54,4.42,4.45,2.61,2.86,2.8,2.49,2.98,2.87,2.16,1.58][i],cut:[0,1,2].includes(i)?0:1,parts:[i],yaw:[49,61,61,36,31,42,36,32,-39,63,58][i],elev:i>=9?5:14,oy:.49})),'thumb.dat')
