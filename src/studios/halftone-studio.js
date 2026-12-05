/* Halftone Studio renderer
 * Extracted from the verified production index.html.
 * Runtime dependencies: Uses shared canvas/context helpers and the app luminance helper.
 * This is an organized source snapshot; the production page remains unchanged.
 */

function halftoneStudio(cols,rows,data){
 const c=$('canvas'),scale=c.width/cols,step=Math.max(2,Math.round(4/scale));ctx.fillStyle='#f0eee5';ctx.fillRect(0,0,c.width,c.height);
 for(let y=0;y<rows;y+=step)for(let x=0;x<cols;x+=step){const i=(y*cols+x)*4,v=lum(data[i],data[i+1],data[i+2]),radius=(1-v/255)*step*scale*.48;if(radius<.35)continue;ctx.beginPath();ctx.arc((x+step/2)*scale,(y+step/2)*scale,radius,0,Math.PI*2);ctx.fillStyle='#111512';ctx.fill()}
}
