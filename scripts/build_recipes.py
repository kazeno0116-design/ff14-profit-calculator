"""Create a recipe snapshot from the same Japanese sheets as the item index."""
import csv, io, json, sys
from pathlib import Path
from update_item_index import DATA_DIR, INDEX_PATH, fetch_bytes, ITEM_URL

def rows(name):
    raw=(Path(sys.argv[1])/f'{name}.csv').read_bytes() if len(sys.argv)>1 else fetch_bytes(ITEM_URL.replace('Item.csv',name+'.csv'))
    return csv.DictReader(io.StringIO(raw.decode('utf-8-sig')))

def build():
    items={row[0] for row in json.loads(INDEX_PATH.read_text())}
    levels={int(r['#']):r for r in rows('RecipeLevelTable')}
    cosmic={int(row[f'Recipe[{i}]']) for row in rows('WKSMissionRecipe') for i in range(5)}-{0}
    records={}
    for r in rows('Recipe'):
        item=int(r['ItemResult'])
        if item not in items:continue
        rid=int(r['#'])
        level=levels[int(r['RecipeLevelTable'])]
        parts=[]
        for i in range(8):
            ing,qty=int(r[f'Ingredient[{i}]']),int(r[f'AmountIngredient[{i}]'])
            if not qty:continue
            if ing not in items or qty<0:raise ValueError((rid,ing,qty))
            parts.extend([ing,qty])
        if rid in records or int(r['AmountResult'])<1 or not parts:raise ValueError(rid)
        def value(key):
            return int(level[key])*int(r[key+'Factor'])//100
        records[rid]=[item,int(r['CraftType']),int(r['AmountResult']),int(level['ClassJobLevel']),
            int(level['Stars']),value('Difficulty'),value('Quality'),value('Durability'),
            int(r['IsExpert']=='True'),int(r['MaxAdjustableJobLevel']),parts]
        profile=[int(level[k]) for k in ('#','ProgressDivider','QualityDivider','ProgressModifier','QualityModifier')]
        if min(profile)<=0:raise ValueError((rid,profile))
        records[rid].extend([int(rid in cosmic),profile])
    target=DATA_DIR/'recipes.json'
    if not records or (target.exists() and len(records)<len(json.loads(target.read_text()))):
        raise ValueError('レシピ件数が減少しました。差分を確認してください。')
    # Mission sheets can contain empty Recipe slots. Only count indexed recipes.
    tagged={rid for rid in records if rid in cosmic}
    old=json.loads(target.read_text()) if target.exists() else {}
    previous={int(k) for k,row in old.items() if len(row)>11 and row[11]}
    if not tagged or previous-tagged:
        raise ValueError('コスモのレシピ対応表を確認してください。')
    target.write_text(json.dumps(records,separators=(',',':'))+'\n')
    print(len(records),'recipes')

if __name__=='__main__':build()
