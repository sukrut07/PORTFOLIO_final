import {cover} from './covers';

self.onmessage = async ({data}) => {
  try {
    const font = new FontFace('Manrope', 'url(./manrope.woff2)', {weight:'200 800'});
    self.fonts.add(await font.load());
    const prints = [];
    for (const [index,project] of data.entries()) prints.push(await cover(project,index));
    self.postMessage(prints);
  } catch {
    self.postMessage(null);
  }
};
