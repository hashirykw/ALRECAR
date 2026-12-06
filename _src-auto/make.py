import asyncio, urllib.parse
from playwright.async_api import async_playwright
from PIL import Image
P=[("home","engine-hero.webp",1,"Car service · Repair · Machine work","Built to<br>run<em>.</em>","Service, repair and machine work for cars that are meant to be driven.","alrecar-auto.nexlyr.solutions"),
   ("services","brakes.webp",0,"Six kinds of work","Services<em>.</em>","Servicing, diagnostics, engine repair, machine work, brakes and tyres.","alrecar-auto.nexlyr.solutions/services"),
   ("engine-lab","engine-explode.webp",1,"Interactive 3D","Engine<br>lab<em>.</em>","Hover, turn and take a V8 apart, one part at a time.","alrecar-auto.nexlyr.solutions/engine-lab"),
   ("workshop","garage.webp",0,"Rijnstraat 45 · Geldermalsen","The<br>workshop<em>.</em>","Lifts, tools and room to take a car apart properly.","alrecar-auto.nexlyr.solutions/workshop"),
   ("about","engine-hands.webp",0,"No guesswork","Fixed to<br>last<em>.</em>","Find the cause, fix it properly, explain it plainly.","alrecar-auto.nexlyr.solutions/about"),
   ("contact","coupe.webp",0,"+31 416 283 126","Book a<br>visit<em>.</em>","Tell us the car and what it’s doing. We’ll come back with a time.","alrecar-auto.nexlyr.solutions/contact")]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1200,"height":630})
        for name,img,eng,k,t,s,u in P:
            q=urllib.parse.urlencode({"img":img,"engine":"1" if eng else "","k":k,"t":t,"s":s,"u":u})
            await pg.goto(f"http://localhost:8777/t.html?{q}"); await pg.wait_for_timeout(700)
            await pg.screenshot(path=f"/tmp/og-{name}.png")
            Image.open(f"/tmp/og-{name}.png").convert('RGB').save(f"/home/claude/build/auto-site/img/og/og-{name}.jpg","JPEG",quality=88,optimize=True,progressive=True)
        await b.close()
asyncio.run(main())
ims=[Image.open(f"/home/claude/build/auto-site/img/og/og-{n}.jpg").resize((600,315)) for n in ["home","services","engine-lab","workshop","about","contact"]]
o=Image.new('RGB',(1200,945)); [o.paste(im,((i%2)*600,(i//2)*315)) for i,im in enumerate(ims)]; o.save('/tmp/og-all.png')
