import asyncio, base64, sys, time
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        pg.on('console', lambda m: print('console', m.text))
        await pg.goto('file:///tmp/mus/r.html')
        for sid in sys.argv[1:]:
            t=time.time(); r=await pg.evaluate(f"rend('{sid}')")
            open(f'/tmp/mus/{sid}.wav','wb').write(base64.b64decode(r['d'])); print(sid, round(r['dur'],1),'s', round(time.time()-t,1),'render')
        print(errs); await b.close()
asyncio.run(m())
