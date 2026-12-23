const fs = require('node:fs')
const photos = Array.from({length:5}, (_,i) =>
  'data:image/jpeg;base64,' + fs.readFileSync(i+'.jpg').toString('base64'))
const script = fs.readFileSync('app.js','utf8')
const html = fs.readFileSync('index.html','utf8')
  .replace('<script src="guides.js"></script>', () => '<script>'+fs.readFileSync('guides.js','utf8')+'</script>')
  .replace('<script src="food.js"></script>', () => '<script>'+fs.readFileSync('food.js','utf8')+'</script>')
  .replace('url(0.jpg)','none')
  .replace('<script src="app.js"></script>', () =>
    '<script>const photos='+JSON.stringify(photos)+';'+script+'</script>')
  .replaceAll('${i}.jpg','${photos[i]}')
fs.writeFileSync('MYFIT.html',html)
