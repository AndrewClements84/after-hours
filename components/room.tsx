export type RoomName = "tokyo" | "cabin" | "orbit";
// Original vector artwork. All rooms work offline after the page has loaded.
export function Room({ room, motion }: { room: RoomName; motion: boolean }) {
  return <div className={`room-art room-${room} ${motion ? "" : "still"}`} aria-hidden="true">
    <svg className="landscape" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#101e29"/><stop offset=".62" stopColor="#34535b"/><stop offset="1" stopColor="#526361"/></linearGradient>
        <linearGradient id="haze" x2="0" y2="1"><stop stopColor="#5f7a7e" stopOpacity="0"/><stop offset="1" stopColor="#90a4a1" stopOpacity=".19"/></linearGradient>
        <linearGradient id="neon" x2="0" y2="1"><stop stopColor="#da8f76" stopOpacity=".55"/><stop offset="1" stopColor="#da8f76" stopOpacity="0"/></linearGradient>
        <radialGradient id="lamp"><stop stopColor="#edb887" stopOpacity=".38"/><stop offset="1" stopColor="#edb887" stopOpacity="0"/></radialGradient>
        <pattern id="windows" width="36" height="44" patternUnits="userSpaceOnUse"><rect x="10" y="10" width="9" height="17" fill="#96b3b3" opacity=".25"/><rect x="24" y="10" width="6" height="17" fill="#edc09a" opacity=".33"/></pattern>
        <pattern id="smallwindows" width="25" height="32" patternUnits="userSpaceOnUse"><rect x="7" y="8" width="7" height="9" fill="#a5bbbc" opacity=".28"/></pattern>
        <filter id="glow"><feGaussianBlur stdDeviation="10"/></filter>
      </defs>
      <rect width="1600" height="1000" fill="url(#sky)"/>
      {room === "tokyo" && <g>
        <circle cx="1160" cy="180" r="200" fill="#728b89" opacity=".08"/>
        <g fill="#334d56" opacity=".7">{Array.from({ length: 26 }, (_, i) => <rect key={i} x={i * 68 - 20} y={280 + ((i * 173) % 210)} width={45 + i % 4 * 10} height="600"/>)}</g>
        <g fill="#213943">{Array.from({ length: 15 }, (_, i) => <g key={i}><rect x={i * 117 - 38} y={375 + ((i * 97) % 180)} width={74 + i % 3 * 10} height="600"/><rect x={i * 117 - 38} y={375 + ((i * 97) % 180)} width={74 + i % 3 * 10} height="600" fill="url(#smallwindows)"/></g>)}</g>
        <g transform="translate(1120 270)"><path d="M65 0 25 460h80L65 0Zm0 35v400M37 340h55M47 240h35M56 130h18M28 430h74" fill="none" stroke="#cb8c79" strokeWidth="3" opacity=".6"/><circle cx="65" cy="2" r="4" fill="#eeb995"/><path d="M12 460h106l-15 15H28Z" fill="#58727a"/></g>
        <path d="M590 705 770 665l230 335H420Z" fill="#35474a"/><path d="m729 705 39-9 126 304H630Z" fill="url(#neon)"/>
        <g><rect x="70" y="420" width="195" height="580" fill="#182c35"/><rect x="85" y="437" width="161" height="500" fill="url(#windows)"/><rect x="125" y="405" width="85" height="14" fill="#263d44"/><path d="M151 405v-70" stroke="#304b51" strokeWidth="4"/>
        <rect x="268" y="550" width="156" height="450" fill="#192e35"/><rect x="280" y="565" width="132" height="430" fill="url(#smallwindows)"/>
        <rect x="1330" y="408" width="200" height="600" fill="#172d36"/><rect x="1348" y="429" width="160" height="570" fill="url(#windows)"/>
        <rect x="1254" y="615" width="69" height="385" fill="#1b343c"/><rect x="1267" y="626" width="40" height="360" fill="url(#smallwindows)"/></g>
        <g transform="translate(280 595)"><rect width="34" height="160" rx="3" fill="#db8c83" opacity=".23" filter="url(#glow)"/><rect width="30" height="150" rx="2" fill="#805c61"/><text x="15" y="28" fill="#edb3a6" fontSize="19" textAnchor="middle" style={{writingMode:"vertical-rl"}}>夜の喫茶</text></g>
        <g transform="translate(1390 470)"><rect width="27" height="124" fill="#ddac75" opacity=".3" filter="url(#glow)"/><rect width="24" height="120" fill="#6c6551"/><text x="12" y="19" fill="#e1c99a" fontSize="16" textAnchor="middle" style={{writingMode:"vertical-rl"}}>ホテル</text></g>
        <rect width="1600" height="1000" fill="url(#haze)"/>
      </g>}
      {room === "cabin" && <g><circle cx="1120" cy="205" r="64" fill="#c8c9ac" opacity=".65"/><path d="m0 630 240-280 210 220 300-350 260 330 220-300 370 400v350H0Z" fill="#354e53"/><path d="m0 730 340-280 280 300 350-320 300 290 330-170v450H0Z" fill="#233f43"/><path d="M0 805q460-150 900 0t700 0v195H0Z" fill="#182f32"/>{Array.from({length:24},(_,i)=><g key={i} transform={`translate(${i*77-50} ${350+(i*83)%230}) scale(${.65+(i%4)*.16})`} fill={i%2 ? "#152d2f":"#1e393b"}><path d="M40 0 0 150h19L-8 230h30L-20 315h120l-42-85h30l-27-80h19Z"/><rect x="34" y="280" width="12" height="170"/></g>)}<path d="M0 920q500-80 1600 10v70H0Z" fill="#1b3233"/></g>}
      {room === "orbit" && <g><rect width="1600" height="1000" fill="#111e2d"/>{Array.from({length:130},(_,i)=><circle key={i} cx={(i*293)%1600} cy={(i*137)%950} r={i%5===0 ? 1.7 : .8} fill="#e0e4d7" opacity={.2+(i%7)/10}/>)}<circle cx="1210" cy="680" r="380" fill="#456570"/><circle cx="1210" cy="680" r="387" fill="none" stroke="#98b4c1" strokeWidth="4" opacity=".25"/><path d="M943 410q250 50 230 200t300 180q-370 260-565-28t35-352" fill="#597c7c" opacity=".5"/><ellipse cx="1210" cy="680" rx="380" ry="380" fill="url(#sky)" opacity=".3"/><path d="m40 160 80-30 215 280-60 50Z" fill="#1f333f"/><path d="m67 160 32-12 201 278-22 17Z" fill="#789094" opacity=".4"/></g>}
      <path d="M0 0h1600v64H0ZM0 0h55v1000H0Zm1545 0h55v1000h-55ZM0 940h1600v60H0Z" fill="#101d23"/>
      <path d="M385 50h20v900h-20Zm790 0h20v900h-20Z" fill="#14242b" opacity=".8"/>
      <path d="M404 64h3v876h-3m790-876h3v876h-3" stroke="#6a7d7d" opacity=".15"/>
      <rect y="935" width="1600" height="25" fill="#324047"/>
      <rect y="960" width="1600" height="40" fill="#101c22"/>
      <ellipse cx="100" cy="940" rx="320" ry="240" fill="url(#lamp)"/>
      <g transform="translate(36 701)"><path d="m36 0-36 138h159L119 0Z" fill="#c29c79"/><path d="m45 0-25 125h119L110 0Z" fill="#d2b18a" opacity=".5"/><path d="M78 138v93m-44 3h88" stroke="#6c7169" strokeWidth="7"/><ellipse cx="79" cy="137" rx="80" ry="9" fill="#edbc86" opacity=".45"/></g>
      <g transform="translate(1420 837)"><ellipse cx="45" cy="95" rx="59" ry="8" fill="#0d191e"/><path d="M0 0h85l-8 85q-35 16-68 0Z" fill="#52615f"/><path d="M85 16q45-5 37 31-3 18-41 15" fill="none" stroke="#52615f" strokeWidth="10"/><path d="M27-20q-17-27 3-52m21 52q-17-27 3-52" fill="none" stroke="#b0b8a3" opacity=".2" strokeWidth="3" className="steam"/></g>
    </svg>
    {room !== "orbit" && <div className="rain-layer">{Array.from({length:55},(_,i)=><i key={i} style={{left:`${(i*43.7)%100}%`,top:`${(i*17)%100}%`,animationDelay:`-${i*.27}s`,animationDuration:`${.7+(i%5)*.3}s`,opacity:.12+(i%4)*.08}}/>)}</div>}
    <div className="scene-shade"/>
  </div>;
}
