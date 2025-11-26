const puppeteer = require('puppeteer');

(async ()=>{
  if(!process.env.E2E_URL){
    console.error('Set E2E_URL environment variable to the site URL (eg: http://127.0.0.1:8080)');
    process.exit(1);
  }
  const url = process.env.E2E_URL;
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  try{
    await page.goto(url, { waitUntil: 'networkidle2' });
    console.log('Opened', url);
    // smoke test: check title
    const title = await page.title();
    console.log('Title:', title);
    // try to find register form
    await page.waitForSelector('#registerForm', { timeout: 5000 });
    console.log('Register form found');
    // done
    console.log('E2E smoke check passed');
    await browser.close();
    process.exit(0);
  }catch(e){
    console.error('E2E failed', e);
    await browser.close();
    process.exit(2);
  }
})();
