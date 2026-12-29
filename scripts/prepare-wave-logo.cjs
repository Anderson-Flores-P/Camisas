const sharp = require('sharp');
const fs = require('node:fs');

sharp('img/Gemini_Generated_Image_35037f830fd4682e.png')
  .extract({ left: 300, top: 337, width: 425, height: 202 })
  .png().toBuffer().then((png) => {
    const data = png.toString('base64');
    fs.writeFileSync('app/icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#C9F0FB"/><image x="5" y="18" width="54" height="28" href="data:image/png;base64,${data}"/></svg>`);
  });
