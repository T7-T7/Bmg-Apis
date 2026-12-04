import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Noxus Cloud — More Than Just Cloud";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",position:"relative",overflow:"hidden",background:"#020D0A",color:"#E8F2ED",fontFamily:"Arial,sans-serif"}}>
      <div style={{position:"absolute",inset:0,display:"flex",opacity:.18,backgroundImage:"linear-gradient(rgba(0,233,139,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(0,233,139,.16) 1px,transparent 1px)",backgroundSize:"52px 52px"}}/>
      <div style={{position:"absolute",width:850,height:850,border:"1px solid rgba(0,233,139,.16)",borderRadius:999,display:"flex",right:-250,top:-530}}/>
      <div style={{position:"absolute",width:620,height:620,border:"1px solid rgba(0,233,139,.12)",borderRadius:999,display:"flex",left:-280,bottom:-430}}/>
      <div style={{display:"flex",alignItems:"center",gap:28,marginBottom:24}}>
        <svg width="124" height="92" viewBox="30 50 840 580">
          <g fill="none" stroke="#36F5A0" strokeWidth="44" strokeLinecap="round" strokeLinejoin="round">
            <path d="M355 385C335 330 290 288 230 288C140 288 80 355 80 435C80 515 140 578 225 578C285 578 325 555 360 515C400 485 470 385 555 290"/>
            <path d="M255 288C255 190 340 100 450 100C555 100 640 170 650 285C665 285 680 286 700 288C775 288 835 350 835 430C835 510 770 575 690 575L550 575C510 575 480 545 455 505"/>
            <ellipse cx="225" cy="435" rx="46" ry="29" strokeWidth="15" transform="rotate(-8 225 435)"/>
          </g>
          <path d="M387 598L405 560L423 598z" fill="#A6FFD0" stroke="#A6FFD0" strokeWidth="7" strokeLinejoin="round"/>
        </svg>
        <div style={{display:"flex",fontSize:82,fontWeight:800,letterSpacing:-3}}>Noxus <span style={{color:"#36F5A0",marginLeft:18}}>Cloud</span></div>
      </div>
      <div style={{display:"flex",fontSize:28,letterSpacing:8,color:"#A6FFD0",marginBottom:38}}>MORE THAN JUST CLOUD</div>
      <div style={{display:"flex",padding:"17px 36px",border:"1px solid rgba(0,233,139,.38)",borderRadius:18,color:"#E8F2ED",fontSize:27}}>Cloud services · Developer APIs</div>
      <div style={{position:"absolute",bottom:28,display:"flex",fontSize:18,color:"#879A90"}}>© 2026 Bmg, Inc.</div>
    </div>,
    {...size},
  );
}
