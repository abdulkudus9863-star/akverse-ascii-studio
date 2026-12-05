/* Pixel Studio renderer
 * Extracted from the verified production index.html.
 * Runtime dependencies: Uses shared canvas/context helpers and the app luminance helper.
 * This is an organized source snapshot; the production page remains unchanged.
 */

function pixelStudio(cols,rows,data){
 const scale=$('canvas').width/cols,cell=Math.max(1,Math.round(scale));ctx.fillStyle='#080b09';ctx.fillRect(0,0,$('canvas').width,$('canvas').height);ctx.imageSmoothingEnabled=false;
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const i=(y*cols+x)*4,r=data[i],g=data[i+1],b=data[i+2],v=lum(r,g,b);ctx.fillStyle='rgb('+Math.round(r*v/Math.max(1,(r+g+b)/3)) +','+Math.round(g*v/Math.max(1,(r+g+b)/3))+','+Math.round(b*v/Math.max(1,(r+g+b)/3))+')';ctx.fillRect(Math.floor(x*scale),Math.floor(y*scale),Math.ceil(scale),Math.ceil(scale))}
}
