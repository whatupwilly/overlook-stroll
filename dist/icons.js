const shapes={
 reset:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/>',
 peak:'<path d="M2 19 10 4l4 8 3-5 6 12zM7 10l3 2 2-2 2 2"/>',
 ball:'<circle cx="12" cy="12" r="9"/><path d="M3 11a8 8 0 0 0 8-8m2 18a8 8 0 0 1 8-8"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 4m0 3.5h.01"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 down:'<path d="m5 9 7 7 7-7"/>',
 camera:'<path d="M8 6 10 3h4l2 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><circle cx="12" cy="13" r="4"/>',
 map:'<path d="m2 5 7-2 6 3 7-2v15l-7 2-6-3-7 2zM9 3v15m6-12v15"/>',
 trail:'<path d="M7 19h9a4 4 0 0 0 0-8H7a3 3 0 0 1 0-6h10m-3-3 3 3-3 3"/><circle cx="5" cy="19" r="2"/>',
 flag:'<path d="M5 22V3m0 1c6-6 8 5 15 0v10c-7 5-9-6-15 0"/>',
 run:'<circle cx="15" cy="4" r="1.8"/><path d="m4 12 4-5 5 1 3 4 5-1m-9-2-3 5 6 2 1 6M9 14l-3 5H2"/>',
 jump:'<circle cx="12" cy="5" r="2"/><path d="m3 4 5 5h8l5-5m-9 5v5m-7 4 3-4h8l3 4M8 22h8"/>',
 drag:'<path d="m9 12-1-8a1.6 1.6 0 0 1 3-.5l1 6 5-1 3 2 1 6-3 5h-7l-7-8q-1-4 5-1Z"/>',
 tub:'<path d="M2 13h20m-19 0 1 4q1 3 4 3h8q3 0 4-3l1-4M7 9c-4-3 3-4 0-7m5 7c-4-3 3-4 0-7m5 7c-4-3 3-4 0-7"/>',
 sauna:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M9 21V8h6v13m-4-7v1"/>',
 house:'<path d="m2 11 10-9 10 9m-17-2v12h5v-8h4v8h5V9"/>',
 lawn:'<path d="M12 22V9m0 6 4-4m-4 6-4-4m4 5C0 19 1 10 5 8a7 7 0 0 1 14 0c4 2 5 11-7 10Z"/>',
 deck:'<path d="M2 19h5v-5h5V9h5V4h5M3 12 13 2"/>',
 gate:'<path d="M3 21V6m18 15V6M3 9Q12 1 21 9M3 18h18M8 6v12m8-12v12M12 5v13"/>',
 door:'<path d="M2 21h20M5 21V3h14v18M5 3l9 3v15m-3-8h.1"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 play:'<path d="M6 4v16l13-8Z" fill="currentColor"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 user:'<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'
}
export const svg=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+shapes[id]+'</svg>'
export const icon=id=>'<i>'+svg(id)+'</i>'
