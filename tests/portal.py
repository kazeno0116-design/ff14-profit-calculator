"""Run from the repository root. Network requests stay on the local test server."""
import json, os, threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, unquote
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def translate_path(self,path):
        return super().translate_path(path.removeprefix('/ff14-profit-calculator'))

server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/ff14-profit-calculator/'
errors=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME'))
 p=b.new_page()
 p.set_default_timeout(12000)
 p.context.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
 p.on('pageerror', lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 def go(f):p.goto(base+f+'/')
 for width in [320,375,1440]:
  p.set_viewport_size({'width':width,'height':840})
  for path in sorted(Path('.').rglob('*.html')):
   p.goto(base+str(path).removesuffix('index.html'))
   if 'http-equiv="refresh"' in path.read_text():
    p.wait_for_url(lambda u:not u.endswith(str(path)))
   p.wait_for_timeout(65)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(path,width)
   for link in p.evaluate('[...document.links].map(x=>x.href)'):
    if link.startswith(base):
     dest=unquote(urlparse(link[len(base):]).path)
     assert Path(dest or '.').exists(),(path,link)
   if p.locator('.sidebar').count():
    assert p.locator('.sidebar .portal-wishlist-nav').count()==1,path
  print('layout',width,flush=True)
 go('crafter/gil')
 for s,v in [('#sellPrice','1000'),('.pm-price','100'),('#targetProfit','10000')]:p.locator(s).first.fill(v)
 p.click('#calcProfit');assert '850' in p.inner_text('#profitResult')
 p.fill('#sellPrice','100');assert not p.query_selector('#addComparison')
 p.click('#calcProfit');assert '利益が出ません' in p.inner_text('#profitResult')
 p.fill('#craftYield','1.5');p.click('#calcProfit');assert '整数' in p.inner_text('#profitResult')
 p.fill('#craftYield','2');p.fill('#craftSeconds','0');p.click('#calcProfit');p.click('#addComparison');assert '1位' not in p.inner_text('#profitComparisons')
 p.click('#addMaterial');assert not p.query_selector('#addComparison')
 p.click('#calcProfit');p.locator('#materialRows .icon-remove').first.click();assert not p.query_selector('#addComparison')
 print('profit OK')
 for f,selector in [('high-end',''),('normal-raid','.raid-series-card'),('alliance-raid','.alliance-card'),('dungeons','')]:
  go('battle/'+f)
  names=p.evaluate("""s=>{let names=[];function read(){names.push(...[...document.querySelectorAll('.battle-reward-toggle')].map(x=>x.dataset.battleReward))}if(s)document.querySelectorAll(s).forEach(x=>{x.click();read()});else if(location.pathname.includes('/dungeons/'))return Object.values(DUNGEON_DATA).flatMap(x=>x.items.map(y=>y[1]));else read();return names}""",selector)
  data=json.load(open('assets/data/'+('dungeon-drops' if f=='dungeons' else 'battle-duty-rewards')+'.json'))
  assert names and set(names)<=set(data),(f,set(names)-set(data),errors)
  p.goto(base+'battle/'+f+'/?wishlistDuty='+names[0]+'#wishlist-source')
  p.locator('.wishlist-star').first.click();p.wait_for_timeout(150);print('width',p.evaluate('document.documentElement.scrollWidth'))
 go('battle/wishlist');print(p.inner_text('#wishlistCount'));p.locator('.wishlist-check input').first.click();print(p.inner_text("#wishlistCount"),p.inner_text("#wishlistFeedback"));p.reload();p.wait_for_timeout(500);print(p.inner_text('#wishlistCount'))
 assert p.inner_text('#wishlistAcquiredCount')=='1件'
 go('crafter/macro');p.click('#macroSkillsTab');print(p.is_visible('#skillsPanel'));p.click('#macroGeneratorTab');p.select_option('#recipeLevel','50')
 for s,v in zip(['craftsmanship','control','cp','durability','difficulty','maxQuality'],[5778,5514,0,80,100,1000]):p.fill('#'+s,str(v))
 p.fill("#initialQuality","1000");p.click("#run");p.wait_for_timeout(350);print(p.inner_text("body")[-380:])
 p.wait_for_function("document.querySelector('#result').textContent.includes('作業')")
 p.fill('#difficulty','9000')
 assert '再生成' in p.inner_text('#result')
 p.click('#macroInspector summary')
 p.fill('#macroInspectionInput','/ac "作業" <wait.1>\n/ac "作業" <wait.3>')
 p.click('#macroInspectionCheck')
 assert 'waitが不足' in p.inner_text('body')
 for width in [320,375,1440]:
  p.set_viewport_size({'width':width,'height':840})
  p.goto(base);cards=p.locator('.site-update-item')
  print(width,cards.count(),[c.is_visible() for c in cards.all()])
  assert cards.count()==3 and all(x.is_visible() for x in cards.all())
  go('battle/reverse')
  for name,needle in [('古ぼけた地図S5','44349'),('†グラディウス','旧FF14引継ぎ'),('ウェザードツールベルト','現在の通常入手先'),('アコライトローブ','サスタシャ')]:
   p.fill('#dropItemName',name);p.click('#dropSearch')
   p.wait_for_selector('.acquisition-item');assert needle in p.inner_text('#dropResult'),p.inner_text('#dropResult')
   assert p.evaluate('document.documentElement.scrollWidth')<=width
  detail=p.locator('.item-detail-link').first.get_attribute('href')
  p.click('#dropResult a[href*="dungeons"]');p.wait_for_selector('.wishlist-star');assert 'サスタシャ' in p.inner_text('#dungeonDetail')
  p.goto(base+'battle/item/?id=3035');p.wait_for_selector('.item-detail-head');assert 'アコライトローブ' in p.inner_text('#itemDetail')
  assert p.evaluate('document.documentElement.scrollWidth')<=width
  print(width,detail,'OK')
 assert not errors,errors
 go('crafter/materials')
 p.fill('#recipeItemQuery','魔導機械修理材');p.click('#recipeItemSearch')
 p.wait_for_selector('.base-material-grid')
 assert 'ダークマタークラスター' in p.inner_text('.base-material-grid')
 assert 'ダークマタークラスター' not in p.inner_text('.crystal-total-row')
 p.fill('#recipeItemQty','3');assert '条件が変更' in p.inner_text('#recipeSearchResult')
 p.fill('#recipeItemQuery','メープル材');p.click('#recipeItemSearch')
 p.wait_for_selector('.base-material-grid')
 assert '× 9' in p.inner_text('.base-material-grid'),p.inner_text('#recipeSearchResult')
 print('local recipes OK')
 assert not errors,errors
 assert p.locator('.shopping-line a').first.evaluate(r"""el => {
   const luminance = color => color.match(/\d+/g).slice(0,3).reduce((sum, channel, i) => {
     const v = Number(channel)/255;
     return sum + [0.2126,0.7152,0.0722][i]*(v<=0.04045 ? v/12.92 : ((v+0.055)/1.055)**2.4);
   },0);
   const style = getComputedStyle(el);
   const values = [style.color,style.backgroundColor].map(luminance);
   return (Math.max(...values)+0.05)/(Math.min(...values)+0.05) >= 4.5;
 }""")
 p.click('.shopping-line input >> nth=0')
 # Keep the saved quantity, expansion depth and checkbox in sync without reloading.
 resume=p.get_by_text('前回の買い物リストを開く',exact=True)
 assert resume.count()==1 and 'qty=3&' in resume.get_attribute('href')
 p.fill('#recipeItemQty','5');p.select_option('#recipeDepth','8');p.click('#recipeItemSearch')
 p.get_by_text('メープル原木 × 15',exact=True).click()
 assert resume.count()==1 and 'qty=5&depth=8' in resume.get_attribute('href')
 resume.click()
 p.wait_for_selector('.shopping-line input')
 assert p.input_value('#recipeItemQty')=='5' and p.input_value('#recipeDepth')=='8'
 assert p.locator('.shopping-line input').first.is_checked()
 p.reload();p.click('text=前回の買い物リストを開く')
 p.wait_for_selector('.shopping-line input');assert p.locator('.shopping-line input').first.is_checked()
 p.click('text=製作利益を計算');p.click('text=このレシピの素材を入力')
 assert p.locator('.pm-qty').first.input_value()=='3'
 assert p.locator('.pm-price').first.input_value()==''
 p.goto(base+'crafter/macro/?recipe=1008')
 p.wait_for_function("document.querySelector('#difficulty').value==='9'")
 assert p.input_value('#maxQuality')=='80' and p.input_value('#durability')=='40'
 print('links OK')
 p.goto(base)
 for term,label in [('サスタシャ','天然要害'),('メープル材','木工師で製作'),('海島綿','採集場所・時間'),('マルムケルプ','魚・釣り場'),('マクロ','ページ・ガイド')]:
  p.fill('#portalQuery',term);p.press('#portalQuery','Enter')
  p.wait_for_function('t=>document.querySelector("#portalMatches").innerText.includes(t)',arg=label)
  if term=='メープル材':assert p.locator('.portal-hit strong').first.inner_text()==term
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 print('global OK')
 for width in [320,375,1440]:
  p.set_viewport_size({'width':width,'height':840})
  p.goto(base)
  assert p.locator('#site-updates .site-update-item').count()==3
  def lookup(term):
   p.fill('#portalQuery',term);p.press('#portalQuery','Enter')
   p.locator('.portal-hit').get_by_text(term,exact=True).first.wait_for(timeout=2500)
  lookup('ギガントードレザー')
  p.locator('.portal-hit summary').first.click()
  prism=p.locator('.portal-hit details a').filter(has_text='ミラージュプリズム（')
  prism.first.wait_for()
  assert p.locator('.portal-hit details a').evaluate_all("""links => links.slice(1).every((el,i) => {
    const prev = links[i].getBoundingClientRect(), next = el.getBoundingClientRect();
    return next.top - prev.bottom >= 8 || next.left - prev.right >= 8;
  })"""), width
  assert prism.all_inner_texts()==['ミラージュプリズム（革細工師）']
  assert prism.first.get_attribute('href').endswith('recipe=30333')
  lookup('統一規格の金属板')
  variants=p.locator('.portal-hit > a').filter(has_text='鍛冶師で製作')
  assert len(set(variants.all_inner_texts()))==4
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  variants.filter(has_text='工数23400').click()
  p.wait_for_selector('.shopping-line')
  assert 'recipe=36255' in p.get_by_text('マクロを生成',exact=True).get_attribute('href')
  p.click('#recipeItemSearch')
  p.wait_for_selector('.recipe-variant-btn')
  assert p.locator('.recipe-variant-btn').count()==4
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.locator('.recipe-variant-btn').filter(has_text='工数4026').click()
  assert 'recipe=36228' in p.get_by_text('製作利益を計算',exact=True).get_attribute('href')
  assert not p.get_by_text('マクロを生成',exact=True).count()
 for rid,mode,values in [(36214,'cosmic',[9100,16300,35]),(36194,'cosmicExpertAlt',[9900,20300,80]),(35830,'100s2',[7500,16500,70])]:
  p.goto(base+'crafter/macro/?recipe='+str(rid))
  p.wait_for_function("document.querySelector('#difficulty').value!==''")
  assert p.input_value('#recipeLevel')==mode
  assert p.is_visible('#cosmicActionField')==mode.startswith('cosmic')
  assert [int(p.input_value('#'+key)) for key in ('difficulty','maxQuality','durability')]==values
 for rid in [36200,36228]:
  p.goto(base+'crafter/macro/?recipe='+str(rid))
  p.get_by_text('このレシピは自動設定の対象外',exact=False).wait_for()
  assert p.input_value('#difficulty')==''
 print('recipe regressions OK',flush=True)

 assert not errors,errors
 go('crafter/macro')
 p.select_option('#recipeLevel','100')
 for s,v in zip(['craftsmanship','control','cp','durability','difficulty','maxQuality','initialQuality'],[5778,5514,633,80,9000,23000,0]):p.fill('#'+s,str(v))
 p.click('#run')
 p.click('#cancelMacro')
 assert '中止' in p.inner_text('#result') and p.is_enabled('#run')
 p.select_option('#recipeLevel','50');p.fill('#difficulty','100');p.fill('#maxQuality','1000');p.fill('#initialQuality','1000')
 p.click('#macroInspector summary');p.fill('#macroInspectionInput','/ac "作業" <wait.3>')
 p.click('#macroInspectionCheck');p.wait_for_function('!document.querySelector("#macroInspectionCheck").disabled')
 assert 'できませんでした' not in p.inner_text('#macroInspectionStatus'),p.inner_text('#macroInspectionStatus')
 print('worker OK',p.inner_text('#macroInspectionStatus')[:110])
 assert not errors,errors
 go('other')
 with p.expect_download() as event:p.click('#saveBackup')
 doc=json.loads(event.value.path().read_text())
 assert doc['format']=='ff14-portal/1'
 p.click('#backup summary')
 p.set_input_files('#readBackup',{'name':'bad.json','mimeType':'application/json','buffer':b'{}'})
 p.wait_for_function("document.querySelector('#backupStatus').textContent.includes('復元できません')")
 assert p.is_disabled('#restoreBackup')
 p.evaluate("localStorage.removeItem('ff14-portal:dungeon-wishlist:v1')")
 p.set_input_files('#readBackup',{'name':'good.json','mimeType':'application/json','buffer':json.dumps(doc).encode()})
 p.once('dialog',lambda d:d.accept())
 p.click('#restoreBackup')
 assert '復元しました' in p.inner_text('#backupStatus')
 go('battle/wishlist');assert '3件' in p.inner_text('#wishlistCount')
 print('backup OK')
 assert not errors,errors
 from edits import check_edits
 check_edits(p,base)
 assert not errors,errors
 from theme import check_theme
 check_theme(p,base)
 assert not errors,errors
 from calculations import check_calculations, check_updates
 for width in (375,1440):
  page=b.new_page(viewport={'width':width,'height':900})
  page.context.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  page.on('pageerror',lambda e:errors.append(str(e)))
  check_calculations(page,base)
  check_updates(page,base)
  page.close()
 assert not errors,errors
 # The heuristic can still find a route when the exact search prunes it.
 # Check the exact bound independently, exposing helpers only in this isolated test.
 source=Path('assets/js/macro/solver.js').read_text()
 p.goto(base+'crafter/macro/')
 p.add_script_tag(content=source.replace('return {solve};','return {exactOptimisticBounds,exactOptimisticQualityGain,exactRemainingLowerBounds};'))
 assert p.evaluate("""()=>{
   const s={...MacroCore.resolveRecipeProfile('50'),effectiveLevel:690,lv:100,craft:5778,control:945,cp:120,
     dur:80,diff:1388,target:2520,initial:0,eye:false,safeOnly:true,cosmicAction:'none',
     enabledSkills:new Set(['preparatoryTouch','basicSynthesis'])};
   const x=MacroCore.fresh(s),bounds=MacroSolver.exactOptimisticBounds(s);
   return [MacroSolver.exactOptimisticQualityGain(x,s,bounds,3),MacroSolver.exactRemainingLowerBounds(x,s,bounds,4).cp];
 }""")==[2520,120]
 print('Exact quality bounds OK')
 from profiles import check_profiles
 page=b.new_page(viewport={'width':375,'height':900})
 page.context.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
 page.on('pageerror',lambda e:errors.append(str(e)))
 check_profiles(page,base)
 page.close()
 assert not errors,errors
 # Verify every fixed linked recipe against its table at and above the level boundary.
 p.goto(base+'crafter/macro/')
 assert p.evaluate("""async()=>{
   const {byRecipe}=await PortalRecipes.load();
   let tested=0;
   for(const r of byRecipe.values()){
    if(r.scaling||!r.level||!r.quality||!r.difficulty||!r.durability)continue;
    if(r.cosmic&&(r.level!==100||r.expert&&r.stars!==1)||r.expert&&r.level!==100)continue;
    const [id,pd,qd,pm,qm]=r.profile;
    const mode=r.cosmic?(r.expert?(id===702||id===703?'cosmicExpertAlt':'cosmicExpert'):'cosmic'):
      r.expert?'100expert':r.level===100&&r.stars?'100s'+r.stars:
      String(Math.max(50,r.level))+(r.stars>=2?'s2to4':'');
    const manual=MacroCore.resolveRecipeProfile(mode);
    const profile=MacroCore.resolveRecipeProfile(mode,{recipe:{...r,mode}});
    if(['pd','qd','pm','qm'].some(key=>manual[key]!==profile[key]))throw Error('Manual '+r.id);
    for(const lv of [r.level,Math.min(100,r.level+1)]){
     const got=MacroCore.bases({...profile,lv,effectiveLevel:MacroCore.PLAYER_LEVEL_TABLE[lv]||lv,craft:5778,control:5514});
     const expectedP=Math.floor((57780+2*pd)*(lv<=r.level?pm:100)/(100*pd));
     const expectedQ=Math.floor((55140+35*qd)*(lv<=r.level?qm:100)/(100*qd));
     if(got.p!==expectedP||got.q!==expectedQ)throw Error('Recipe '+r.id+' Lv'+lv);
    }
    tested++;
   }
   return tested;
 }""")>=12668
 print('Linked recipe coefficients OK')
