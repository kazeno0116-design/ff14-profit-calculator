import json

def check_profiles(p,base):
    def go(path):
        p.goto(base+path)
    for rid,mode,level,expected in [(5166,'90',90,236),(34800,'90s2to4',90,207),(34800,'90s2to4',100,295),
                                   (36194,'cosmicExpertAlt',100,341),(36196,'cosmicExpert',100,301)]:
        go('crafter/macro/?recipe='+str(rid))
        p.wait_for_function("document.querySelector('#recipeLevel').linkedRecipe")
        assert p.input_value('#recipeLevel')==mode
        control=5514 if rid>=36194 else 3000
        for k,v in dict(crafterLevel=level,control=control,craftsmanship=5778,cp=32,initialQuality=0).items():
            p.fill('#'+k,str(v))
        if rid<36194:
            p.click('#macroInspector summary')
            p.fill('#macroInspectionInput','/ac "精密作業" <wait.3>')
            p.click('#macroInspectionCheck')
            assert '品質 '+str(expected)+'/' in p.inner_text('#macroInspectionStatus'),p.inner_text('#macroInspectionStatus')
        else:
            p.fill('#difficulty','1')
            p.fill('#maxQuality','1')
            p.click('#run')
            p.wait_for_function("!document.querySelector('#run').disabled")
            assert '基礎品質 '+str(expected) in p.inner_text('#summary'),p.inner_text('#summary')
        p.select_option('#recipeLevel','50')
        assert p.evaluate('!document.querySelector("#recipeLevel").linkedRecipe')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    print('Profiles OK',p.viewport_size)
    go('crafter/materials/?recipe=1008&qty=7&depth=8')
    p.locator('.shopping-line input').first.check()
    key='ff14:shopping:v1'
    def snapshot():
        return json.loads(p.evaluate('k=>localStorage.getItem(k)',key))
    before=snapshot()
    go('crafter/materials/?recipe=1008')
    p.locator('.shopping-line input').first.wait_for()
    assert snapshot()==before
    p.get_by_text('前回の買い物リストを開く').click()
    p.get_by_text('メープル原木 × 21',exact=True).wait_for()
    assert p.locator('.shopping-line input').first.is_checked()
    go('other/')
    p.click('#backup summary')
    def allowed(data):
        upload=dict(format='ff14-portal/1',data=data)
        p.set_input_files('#readBackup',dict(name='check.json',mimeType='application/json',buffer=json.dumps(upload).encode()))
        p.wait_for_function("document.querySelector('#backupStatus').textContent.length>0")
        return p.is_enabled('#restoreBackup')
    assert not allowed({key:dict(before,qty=3)})
    assert not allowed({key:dict(before,recipe=999999999,sig=before['sig'].replace('[1008,','[999999999,'))})
    assert not allowed({'profitComparisons':[dict(sell=100,target=500,craftSec=30,result=dict(profit=90000,hourly=10800000))]})
    assert allowed({key:before})
    assert snapshot()==before
    print('Shopping and restore OK')
