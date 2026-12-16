"""Browser regression checks for changes made after entering a value or starting work."""
import json

def check_edits(p,base):
    def goto(path):
        p.goto(base+path)
    def click_label(key):
        p.locator('label:has(#'+key+')').click()
    def fits():
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),p.url

    p.context.grant_permissions(['clipboard-read','clipboard-write'])
    goto('tools/party-target-macro/')
    for key in ['includeErrorOff','includeIcon']:
        click_label(key)
    for _ in range(13):
        p.click('#addActionRow')
    for field in p.locator('.action-name-input').all():
        field.fill('救出')
    p.click('#selectAllSlots')
    p.click('#generateMacros')
    assert p.locator('.party-target-copy').count()==8
    shown=p.locator('#macroResults code').last.text_content()
    p.locator('.party-target-copy').last.click()
    p.get_by_text('コピー済み',exact=True).wait_for()
    assert len(shown.splitlines())==15 and shown==p.evaluate('navigator.clipboard.readText()')
    for key in ['includeErrorOff','includeIcon']:
        click_label(key)
    assert not p.locator('.party-target-copy').count()
    p.click('#generateMacros')
    assert '17行' in p.inner_text('#macroMessage') and not p.locator('.party-target-copy').count()
    for _ in range(2):
        p.locator('.party-action-remove').last.click()
    for edit in [lambda:p.locator('.action-name-input').first.fill('レイズ'),lambda:p.click('#addActionRow'),lambda:p.click('#clearSlots')]:
        p.click('#generateMacros')
        assert p.locator('.party-target-copy').count()==8
        edit()
        assert not p.locator('.party-target-copy').count()

    goto('crafter/macro/')
    p.select_option('#recipeLevel','cosmic')
    for key in ['cosmicSteadyToggle','cosmicMiracleToggle','cosmicSteadyToggle']:
        if not p.is_checked('#'+key):
            click_label(key)
        assert p.is_checked('#'+key) and p.locator('#cosmicActionField input:checked').count()==1
    for key,value in [('craftsmanship','5778'),('control','5514'),('cp','633'),('difficulty','100'),('durability','80'),('maxQuality','1000')]:
        p.fill('#'+key,value)
    p.fill('#craftsmanship','5778.5')
    p.click('#run')
    p.locator('#result .error').wait_for()
    assert '整数' in p.inner_text('#result')
    p.fill('#craftsmanship','5778')
    assert not p.locator('#result .error').count()
    p.fill('#craftsmanship','5778.5')
    p.reload()
    assert p.input_value('#craftsmanship')=='5778'
    p.select_option('#recipeLevel','cosmic')
    assert p.is_checked('#cosmicSteadyToggle') and not p.is_checked('#cosmicMiracleToggle')
    p.click('#macroInspector summary')
    p.fill('#macroInspectionInput','/ac "作業" <wait.1>\n/ac "作業" <wait.3>')
    p.click('#macroInspectionCheck')
    assert 'waitが不足' in p.inner_text('#macroInspectionIssues')
    p.fill('#macroInspectionInput','/ac "作業" <wait.3>')
    assert p.is_hidden('#macroInspectionIssues') and 'もう一度' in p.inner_text('#macroInspectionStatus')

    goto('crafter/gil/')
    p.fill('#sellPrice','1000')
    for key,value in [('name','メープル原木'),('price','45'),('qty','0')]:
        p.locator('.pm-'+key).first.fill(value)
    p.click('#calcProfit')
    p.reload()
    assert [p.locator('.pm-'+key).first.input_value() for key in ['name','qty','price']]==['メープル原木','0','45']
    goto('other/')
    status='ff14CrafterMacroGenerator.playerStatus.v2'
    p.evaluate('k=>localStorage.setItem(k,JSON.stringify({craftsmanship:"5778.5",control:"5514",cp:"633"}))',status)
    with p.expect_download() as download:
        p.click('#saveBackup')
    data=json.loads(download.value.path().read_text())['data']
    assert data[status]==dict(craftsmanship='',control='5514',cp='633')
    assert '不正' in p.inner_text('#backupStatus') and data['profitCalculatorInputs']['materials'][0]['qty']==0
    assert '5778.5' in p.evaluate('k=>localStorage.getItem(k)',status)

    for path,field,button,result,old,new in [
        ('battle/reverse/','#dropItemName','#dropSearch','#dropResult','アコライトローブ','メープル材'),
        ('gatherer/fishing/','#fishQuery','#fishSearch','#fishResult','マルムケルプ','ブルームーン・ローチ')]:
        goto(path)
        p.evaluate('''() => {
          const original=window.fetch;
          const gate=new Promise(resolve=>window.resumeSearch=resolve);
          window.fetch=async (...args)=>{await gate;return original(...args)};
        }''')
        p.fill(field,old)
        p.click(button)
        assert p.is_disabled(button)
        p.fill(field,new)
        assert p.is_enabled(button)
        p.evaluate('window.resumeSearch()')
        p.wait_for_load_state('networkidle')
        assert old not in p.inner_text(result)
        p.click(button)
        p.locator(result+' .lookup-summary').wait_for()
        assert new in p.inner_text(result)
    assert p.locator('.fish-direct-item').count()==1
    for width in (320,375,1440):
        p.set_viewport_size({'width':width,'height':840})
        goto('')
        for word in ['ブルームーン・ローチ','基地生活用のベッド']:
            p.fill('#portalQuery',word)
            p.press('#portalQuery','Enter')
            p.locator('.portal-hit').get_by_text(word,exact=True).first.wait_for()
            fits()
            if word=='ブルームーン・ローチ':
                assert p.locator('#portalMatches a[href*="gatherer/fishing"]').count()==1
                assert p.locator('.portal-hit').count()==1
                p.locator('.portal-hit summary').first.click()
                assert p.locator('.portal-hit a[href*="battle/item/"]').count()==8
                fits()
            else:
                links=p.locator('.portal-hit a[href*="materials"]').all_inner_texts()
                assert len(set(links))==2 and all('工数' in label for label in links)
        goto('crafter/materials/')
        p.fill('#recipeItemQuery','基地生活用のベッド')
        p.click('#recipeItemSearch')
        p.locator('.recipe-candidate').first.wait_for()
        assert len(set(p.locator('.recipe-candidate').all_inner_texts()))==2
        fits()
    print('edits OK',flush=True)
