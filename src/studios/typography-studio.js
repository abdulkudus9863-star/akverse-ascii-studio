/* Typography Studio renderer
 * Extracted from the verified production index.html.
 * Runtime dependencies: Uses shared canvas/context helpers and the app luminance helper.
 * This is an organized source snapshot; the production page remains unchanged.
 */

function typographyStudio(cols,rows,data){
 const c=$('canvas'),scale=c.width/cols;ctx.fillStyle='#050806';ctx.fillRect(0,0,c.width,c.height);const words='AKVERSE BUILDING TOMORROW TODAY CREATE CODE DESIGN UNIVERSE ';let n=0;ctx.textBaseline='top';ctx.font=Math.max(5,scale*.82)+'px ui-monospace,monospace';
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const i=(y*cols+x)*4,v=lum(data[i],data[i+1],data[i+2]);if(v<18)continue;const ch=words[n++%words.length];const a=.22+(v/255)*.78;ctx.fillStyle='rgba(157,218,169,'+a+')';ctx.fillText(ch,x*scale,y*scale)}
}
