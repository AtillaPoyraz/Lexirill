"""Check touch input on a mobile viewport, with a zoomable positive control."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"), args=["--no-sandbox"])
    ctx = browser.new_context(is_mobile=True,has_touch=True,viewport={"width":390,"height":740})
    def touch(kind,points):
        session.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[
            dict(id=i,x=x,y=y) for i,(x,y) in enumerate(points)]))
        page.wait_for_timeout(18)
    def pinch():
        for n in range(12):
            r=30+n*10
            touch('Start' if n==0 else 'Move',[(195-r,300),(195+r,300)])
        touch('End',[])
        page.wait_for_timeout(200)
        return page.evaluate('visualViewport.scale')
    page=ctx.new_page()
    session=ctx.new_cdp_session(page)
    page.set_content('<meta name="viewport" content="width=device-width,initial-scale=1"><p>Pinch here</p>')
    assert pinch()>1.1, 'Pinch did not work in the control'
    page.close()
    page=ctx.new_page()
    session=ctx.new_cdp_session(page)
    page.goto((Path(__file__).resolve().parents[1]/'web/index.html').as_uri())
    page.wait_for_selector('nav button')
    assert pinch()==1
    page.locator('nav [data-a="Library"]').tap()
    page.locator('[data-a="deck-mixed"]').tap()
    assert pinch()==1
    for i in range(12):
        touch('Start' if i==0 else 'Move',[(185,560-i*24)])
    touch('End',[])
    page.wait_for_timeout(300)
    assert page.evaluate('scrollY')>0
    page.evaluate('scrollTo(0,0)')
    page.locator('[data-a="add"]').first.tap()
    page.fill('#term','focus')
    assert pinch()==1 and page.input_value('#term')=='focus'
    print('Control zoomed. Today, Library and editor stayed at 1x. Scrolling and editing passed.')
