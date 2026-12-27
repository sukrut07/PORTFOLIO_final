// Draw each print once. The carousel reuses its texture across the curved strips.
export function cover(project, index) {
  const canvas = typeof document === 'undefined' ? new OffscreenCanvas(660,660) : document.createElement('canvas');
  canvas.width = canvas.height = 660;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0,0,660,660);
  ctx.fillStyle = ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(2,2,656,656,30);
  ctx.stroke();
  ctx.font = '400 34px Manrope, sans-serif';
  ctx.fillText(String(index+1).padStart(2,'0'),36,61);
  ctx.fillStyle = '#ceff00';
  ctx.fillText(project.award ? '★' : '↗',578,61);
  ctx.fillStyle = '#fff';
  ctx.font = '400 48px Manrope, sans-serif';
  ctx.fillText(project.title,32,516,596);
  ctx.font = '400 35px Manrope, sans-serif';
  const words = project.summary.split(' ');
  let line = words.shift();
  while(words.length && ctx.measureText(line+' '+words[0]).width < 596){
    line += ' ' + words.shift();
  }
  ctx.fillText(line,32,566,596);
  ctx.fillText(words.join(' '),32,610,596);
  ctx.translate(330,250);
  ctx.scale(.76,.76);
  const tau = Math.PI*2;
  const n = index%14+1;
  ctx.lineWidth = 4;
  for(let i=0;i<50;i++){
    const t=i/49;
    ctx.save();
    ctx.beginPath();
    switch(index%5){
      case 0:
        ctx.rotate(t*Math.PI);
        ctx.ellipse(65,0,152,52+n*4,0,0,tau);
        break;
      case 1:
        ctx.rotate(t*(1+n*.1));
        ctx.roundRect(-172+t*136,-172+t*136,344-272*t,344-272*t,6+n*3);
        break;
      case 2:
        ctx.rotate(-.3);
        ctx.ellipse(0,300*t-150,148+60*Math.cos(t*tau*n/4),58,0,0,tau);
        break;
      case 3:
        for(let x=-240;x<=240;x+=3){
          const y= (t-.5)*265 + Math.sin(x*.014+t*n*.6)*85*Math.cos(x/158);
          ctx.lineTo(x,y);
        }
        break;
      case 4:
        ctx.rotate(t*tau);
        ctx.ellipse(95,0,100+30*Math.cos(t*tau*n),31,.6,0,tau);
        break;
    }
    ctx.stroke();
    ctx.restore();
  }
  if (canvas.convertToBlob) return canvas.convertToBlob();
  return new Promise(resolve => {
    canvas.toBlob(blob => {
      // Each URL lives as long as this document so filters can reuse all prints.
      resolve(blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png'));
      canvas.width = canvas.height = 0;
    }, 'image/png');
  });
}
