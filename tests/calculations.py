def check_calculations(p, base):
    p.goto(base+'crafter/gil/')
    price=p.locator('.pm-price').first
    p.fill('#sellPrice','1000')
    p.click('#calcProfit')
    assert '入力が不足' in p.inner_text('#profitResult')
    price.fill('0')
    p.click('#calcProfit')
    assert '950 ギル' in p.inner_text('#profitResult')
    assert p.locator('#profitResult .result-item').count()==1
    p.fill('#marketTax','5.5')
    p.click('#calcProfit')
    p.fill('#marketTax','')
    p.click('#calcProfit')
    assert '販売手数料' in p.inner_text('#profitResult')
    p.reload()
    assert p.input_value('#marketTax')=='5.5' and price.input_value()=='0'
    p.locator('.pm-name').nth(1).fill('メープル原木')
    p.click('#calcProfit')
    assert '購入単価' in p.inner_text('#profitResult') and not p.query_selector('#addComparison')
    p.locator('.pm-name').nth(1).fill('')
    p.fill('#marketTax','0')
    price.fill('99')
    for n in (3,1):
        p.fill('#sellPrice',str(99+n))
        p.fill('#craftSeconds',str(n))
        p.click('#calcProfit')
        p.click('#addComparison')
    p.reload()
    assert p.input_value('#marketTax')=='0'
    assert p.locator('#profitComparisons .is-best').count()==2
    assert '同率' in p.inner_text('#profitComparisons')
    p.goto(base+'crafter/macro/')
    p.select_option('#recipeLevel','50')
    for key,value in dict(craftsmanship=5778,control=945,cp=633,durability=80,difficulty=1388,maxQuality=2100).items():
        p.fill('#'+key,str(value))
    p.click('#macroInspector summary')
    p.fill('#macroInspectionInput','/ac "加工" <wait.3>\n'*5+'/ac "作業" <wait.3>')
    p.click('#macroInspectionCheck')
    assert '品質 2100/2100、残CP 543、残耐久 20' in p.inner_text('#macroInspectionStatus')
    p.wait_for_function('!document.querySelector("#macroInspectionCheck").disabled')
    print('calculations OK',p.viewport_size)
