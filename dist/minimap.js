// Project the exact walking paths into a north-up pocket map.
import {start,end,nodes,sideRoads,point,connections} from './trail.js'

function xy({x,z}){
 const a=x-start.x,b=z-start.z
 return [Math.round(10*(418+.856*(.8*a+.6*b)))/10,Math.round(10*(217+.578*(-.6*a+.8*b)))/10]
}
const path=arr=>arr?.length?'M'+arr.map(xy).join('L'):''
const roads=path(nodes)+path(connections.galen)
const branches=sideRoads.map(path).join('')
const trails=Object.entries(connections).filter(([k])=>!['galen','front'].includes(k)).map(([,p])=>path(p)).join('')
const trailhead=xy(connections.path[0])
const home=connections.front.at(-1)
const court=xy(point(-244,6))
const overlook=xy(connections.ridge.at(-1))

const grove=[[22,35,.85],[37,31,1],[52,36,.69],[87,20,.76],[104,24,.88],
 [284,49,.98],[299,53,.76],[324,44,.74],[415,65,.82],[430,61,1.18],[444,66,.9],
 [15,140,1],[27,149,.7],[52,207,1.1],[67,207,.98],[82,209,.75],[154,228,.68],[168,229,1],
 [33,251,.84],[46,245,1],[62,250,.82],[455,246,1.06],[473,243,.75],[485,245,.83],[485,109,.87]]
const trees=grove.map(([x,y,s],i)=>`<g transform="translate(${x} ${y}) scale(${s})">
 <ellipse cx="1" cy="1" rx="8" ry="2.5" fill="#3c8064" opacity=".23"/>
 <path d="M0 0V-10" stroke="#886648" stroke-width="2.8"/>
 ${i%3===1?
 '<path d="M-8 -4l4 -7h-2l6 -12 6 12H4l4 7z" fill="#40816b"/><path d="M0 -23l6 12H4l4 7H0Z" fill="#1a5949" opacity=".5"/>':
 '<path d="M-5 -4a5 5 0 0 1-1-10 6 6 0 0 1 12 1A5 5 0 1 1 5-4Z" fill="#68a77e"/><path d="M-5 -4Q5-6 5-14A5 5 0 0 1 5-4Z" fill="#3a896b"/>'}
 </g>`).join('')
const hills=`
 <rect width="510" height="270" rx="18" fill="#deeed7"/>
 <path fill="#cce4c3" d="M0 18Q0 0 18 0H260C195 27 251 68 171 76S90 129 0 108Z M0 147Q67 125 101 147T213 182L218 270H18Q0 270 0 252Z M328 0H492Q510 0 510 18V111C458 115 452 57 412 57S360 54 328 0"/>
 <path fill="none" stroke="#b0d3ac" stroke-width="1.6" d="M1 59Q78 90 127 1 M0 76Q72 99 113 44T180 0M0 95C70 111 106 83 145 46S192 26 204 1 M0 169Q54 146 105 180T215 253 M0 186Q45 161 99 198L198 269 M0 215Q51 186 87 214T149 270 M406 0Q421 41 471 41T510 49 M375 0Q399 46 449 53T509 81 M339 269Q408 246 437 206T510 172 M397 269Q426 255 451 223T509 193"/>
 ${trees}
 <g fill="#164f45" transform="translate(480 32)">
 <text text-anchor="middle" y="-7" font-size="15">N</text>
 <path d="M0-2L-8 18 0 13 8 18Z"/><path d="M0-2V13L8 18Z" fill="#58987b"/>
 </g>`

const dot=([x,y],r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#185a4d" stroke="#fffdf4" stroke-width="2.5"/>`
const house=([x,y])=>`<g transform="translate(${x} ${y})">
 <path d="M-10 -6L0 -15 10 -6V5H-10Z" fill="#fff6d6" stroke="#52755c" stroke-width="1.6"/>
 <path d="M-12 -6L0 -16 12 -6" fill="none" stroke="#bb5a34" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.5"/>
 <path d="M-3 5V-4H3V5" fill="#245c50"/>
 </g>`
const landmarks=`
 ${house([xy(end)[0]-14,xy(end)[1]-6])}
 ${dot(xy(end))}
 ${house([xy(home)[0]-13,xy(home)[1]+19])}
 ${dot(trailhead,5.5)}
 <g transform="translate(${court}) rotate(-14)">
 <rect x="-13" y="-8" width="26" height="16" rx="2" fill="#398774" stroke="#fffcf1" stroke-width="2"/>
 <path d="M0-8V8M-13-5H13M-13 5H13M-7-5V5M7-5V5M-7 0H7" fill="none" stroke="#fffcf1" stroke-width="1.2"/>
 </g>
 <g transform="translate(${overlook})">
 <circle r="13" fill="#185a4d" stroke="#fffcf1" stroke-width="2.5"/>
 <circle cx="4" cy="-5" r="2.5" fill="#ffbc55"/>
 <path d="M-10 5l6-11 5 8 3-4 6 7Z" fill="#fff7d9"/>
 </g>`

const labels=`
 <g fill="#164f45" font-size="17" text-anchor="middle" stroke="#deeed7" stroke-width="4" paint-order="stroke" stroke-linejoin="round">
 <text x="49" y="72" text-anchor="start">247</text>
 <text x="129" y="131">Tiburon Ct</text>
 <text x="326" y="95" font-size="15" transform="rotate(10 326 95)">Rosemont Ct</text>
 <text x="368" y="178">Galen Dr</text>
 <text x="377" y="246">Home</text>
 <text x="470" y="148" font-size="15" transform="rotate(-90 470 148)">Hilltop</text>
 <text x="209" y="251">Tennis</text>
 <text x="309" y="229" fill="#874622">Trailhead</text>
 <text x="217" y="27" fill="#164f45" font-size="18">Acalanes Ridge</text>
 </g>`
export function routeMap(player=null,route=[]){
 const [px,py]=xy(player||home)
 return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 510 270" style="display:block;width:100%;height:auto" font-family="Arial,sans-serif" font-weight="700" role="img" aria-label="Neighborhood map of Galen Drive, the trails to Acalanes Ridge, and 247 Tiburon Court. The gold dot shows your position.">
 ${hills}
 <g stroke-linecap="round" stroke-linejoin="round" fill="none">
 <path d="${branches}" stroke="#fffbed" stroke-width="6"/>
 <path d="${roads}" stroke="#fffdf4" stroke-width="13"/>
 <path d="${roads}" stroke="#579782" stroke-width="7"/>
 <path d="${path(connections.front)}" stroke="#579782" stroke-width="4"/>
 <path d="${trails}" stroke="#fff8db" stroke-width="7"/>
 <path d="${trails}" stroke="#a45b34" stroke-width="3.6" stroke-dasharray="4 6"/>
 ${route.length>1?`<path d="${path(route)}" stroke="#ac671d" stroke-width="7"/><path d="${path(route)}" stroke="#ffc355" stroke-width="4.6"/>`:''}
 </g>
 ${landmarks}
 ${labels}
 <circle cx="${px}" cy="${py}" r="14" fill="#f1a335" opacity=".35"/>
 <circle cx="${px}" cy="${py}" r="8" fill="#ffb546" stroke="#144e45" stroke-width="2.8"/>
 <circle cx="${px}" cy="${py}" r="3" fill="#fffdf4"/>
 </svg>`
}
