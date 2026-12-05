/* Shared raster animation/touch renderer extracted from production index.html.
 * Depends on the existing app canvas, pointer state, animation scheduler and DOM controls.
 * Kept as a source snapshot; not yet imported by the production entry point.
 */

function renderRasterStudio(engine,cols,rows,data,animate){
 engine(cols,rows,data);
 const baseCanvas=document.createElement('canvas');baseCanvas.width=$('canvas').width;baseCanvas.height=$('canvas').height;
 baseCanvas.getContext('2d').drawImage($('canvas'),0,0);
 const duration=2600+(100-+$('speed').value)*15;
 rasterState={base:baseCanvas,w:baseCanvas.width,h:baseCanvas.height,started:performance.now(),duration,animate};
 paintRasterFrame(performance.now());
 $('status').textContent=({pixel:'Pixel Studio',sketch:'Sketch Studio',glitch:'Glitch Studio',halftone:'Halftone Studio',typography:'Typography Studio'}[mode]||'Studio')+' · '+(animate?animationLabel()+' animation':'Ready')+' · touch effects active';
}
