import os, tempfile, json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':844})
 p.set_default_timeout(3500)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto((root/'web/index.html').as_uri())
 def click(a):p.locator('[data-a="'+a+'"]').first.click()
 click('Library');assert '1000 words' in p.inner_text('main')
 click('deck-academic');assert '400 words' in p.inner_text('main')
 p.fill('#search','mitigate');assert 'mitigate' in p.inner_text('#results')
 click('save');click('Today');click('add');p.fill('#term','garden bench');p.fill('#englishMeaning','A seat in the garden.');p.fill('#translation','Bahçe bankı');click('commit')
 click('Settings');p.select_option('#meaningLanguage','both');p.select_option('#deckMode','personal');p.select_option('#rotationInterval','105')
 click('Review');click('reveal');click('good');click('Today')
 assert '1 / 10' in p.inner_text('main')
 p.reload();click('Settings')
 assert p.input_value('#rotationInterval')=='105'
 p.locator('summary').filter(has_text='Data').click()
 with p.expect_download() as download:click('export')
 data=json.loads(download.value.path().read_text());assert len(data['words'])==1001
 assert len(data['reviewEvents'])==1
 p.on('dialog',lambda dialog:dialog.accept())
 p.set_input_files('#file',{'name':'old.json','mimeType':'application/json','buffer':json.dumps({'schemaVersion':1,'preferences':{'rotationInterval':3,'meaningLanguage':'turkish'},'words':[data['words'][0]],'reviewEvents':data['reviewEvents']}).encode()})
 p.wait_for_timeout(350)
 assert p.input_value('#rotationInterval')=='3'
 click('Library');assert '1001 words' in p.inner_text('main')
 for width in [320,390,430]:
  p.set_viewport_size({'width':width,'height':812})
  for t in ['Library','Settings','Review','Today']:
   click(t);assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,t)
 assert not errors,errors
 print('UI passed: library, search, add, bookmark, review, restore, export, persisted settings, 3 viewport widths')
 # Emulate just the message boundary. This does not test platform SDKs.
 for platform in ['android','ios']:
  p=b.new_page(viewport={'width':390,'height':844})
  p.set_default_timeout(4000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('dialog',lambda dialog:dialog.accept())
  p.add_init_script("""
    window.logOps=[];
    const bridge={postMessage(raw){
      let m=JSON.parse(raw), val=true;
      logOps.push(m.op);
      if(m.op==='load')val=localStorage.data||'';
      if(m.op==='languages')val=['en','ja','es','tr'];
      if(m.op==='translate')val=m.target==='ja'?'テスト':'prueba';
      if(m.op==='save'){localStorage.data=m.data;localStorage.widget=m.widgets}
      queueMicrotask(()=>window.loopResult(m.id,val,''));
    }};
  """+("window.LoopAndroid=bridge;" if platform=='android' else "window.webkit={messageHandlers:{loop:bridge}};"))
  p.goto((root/'web/index.html').as_uri())
  click('Settings')
  p.select_option('#target','ja')
  p.select_option('#meaningLanguage','translated')
  p.select_option('#deckMode','personal')
  click('Today');click('add')
  p.fill('#term','test card');p.fill('#englishMeaning','A card for tests.')
  click('single');p.wait_for_function("document.querySelector('#translation').value==='テスト'")
  click('commit');click('audio')
  assert 'テスト' in p.inner_text('main')
  assert p.evaluate("logOps.includes('speak')")
  click('Settings');p.select_option('#target','es')
  click('translate')
  p.wait_for_function("JSON.parse(localStorage.widget).pools[0][0].definition==='prueba'")
  p.reload()
  p.wait_for_selector('[data-a="audio"]')
  assert 'prueba' in p.inner_text('main')
  assert ('Translated by Google' in p.inner_text('main'))==(platform=='android')
  assert not errors,errors
  print(platform,'mock bridge passed: language selection, pronunciation request, single and batch translations, widget projection, reload')
