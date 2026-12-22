import asyncio
from playwright.async_api import async_playwright
from PIL import Image
CASES={
 'ok':'',
 'frozen':"const p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){const v=this;return p.call(v).then(()=>{setTimeout(()=>v.pause(),1100)})};",
 'never_moves':"HTMLMediaElement.prototype.play=function(){return Promise.resolve()};",
 'play_hangs':"HTMLMediaElement.prototype.play=function(){return new Promise(()=>{})};",
 'blocked':"HTMLMediaElement.prototype.play=function(){return Promise.reject(new DOMException('x','NotAllowedError'))};",
 '3g':"Object.defineProperty(navigator,'connection',{value:{effectiveType:'3g',saveData:false}});",
 'no_video_file':'ROUTE','slow_net':'SLOW','no_webgl':"HTMLCanvasElement.prototype.getContext=()=>null;"}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); rows=[]
        for n,js in CASES.items():
            c=await b.new_context(viewport=dict(width=390,height=780),device_scale_factor=2,is_mobile=True,has_touch=True,user_agent='Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'); g=await c.new_page(); g.on('pageerror',lambda e:print('ERR',n,e))
            if js=='ROUTE': await g.route('**/*.mp4',lambda r:r.abort())
            elif js=='SLOW':
                async def sl(r): await asyncio.sleep(9); await r.abort()
                await g.route('**/*.mp4',sl)
            elif js: await g.add_init_script(js)
            await g.add_init_script("window.__t0=performance.now();new MutationObserver(()=>{const i=document.getElementById('intro');if(i?.classList.contains('i-say')&&!window.__say){window.__say=performance.now()-window.__t0}}).observe(document,{subtree:true,childList:true,attributes:true})")
            await g.goto('http://localhost:8123/'); 
            for k in range(6): await g.wait_for_timeout(330 if n in('3g','ok') else 700); await g.screenshot(path=f'out/ph_{n}_{k}.png')
            await g.wait_for_timeout(3200); say=await g.evaluate("Math.round(window.__say)"); cls=await g.evaluate("document.getElementById('intro').className"); await g.screenshot(path=f'out/ph_{n}_6.png')
            await g.tap('.go'); await g.wait_for_timeout(1500); gone=await g.evaluate("document.getElementById('intro').hidden&&!document.documentElement.classList.contains('lock')"); print(f'{n:14} button at {say} ms | {cls} | entered {gone}',flush=True); rows.append(n); await c.close()
        await b.close()
    W=Image.new('RGB',(7*172,4*338),'#777')
    for r,n in enumerate(['ok','frozen','3g','slow_net']):
        for k in range(7): W.paste(Image.open(f'out/ph_{n}_{k}.png').convert('RGB').resize((168,336)),(k*172,r*338))
    W.save('out/phone.png')
asyncio.run(main())
