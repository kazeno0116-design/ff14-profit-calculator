"""Build direct links to the portal's reward lists from stable item IDs."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'assets/data'

def read(name):
    return (ROOT / name).read_text(encoding='utf-8')

def data(name):
    return json.loads(read('assets/data/' + name + '.json'))

def assignment(path, variable):
    source = read(path).split('const ' + variable + '=', 1)[1]
    return json.JSONDecoder().raw_decode(source)[0]

def build():
    items = {row[0]: row for row in data('item-index')}
    crystals = {i for i, row in items.items() if row[2] == 'クリスタル'}
    if crystals != set(range(2, 20)):
        raise ValueError('クリスタルの分類が変わりました。素材の判定を確認してください。')
    hashes = read('assets/data/lodestone-item-id.txt').splitlines()
    ids = {key: i for i, key in enumerate(hashes, 1) if key}
    if len(ids) != sum(bool(x) for x in hashes):
        raise ValueError('公式DBの識別子が重複しています')
    routes = {}
    def register(kind, names):
        for name in names:
            if name in routes:
                raise ValueError('入手先の重複 ' + name)
            routes[name] = kind
    normal = assignment('assets/js/pages/battle-normal-raid.js', 'raidData')
    alliance = assignment('battle/alliance-raid/index.html', 'ALLIANCE_SERIES')
    high = read('assets/js/pages/battle-high-end.js').splitlines()[0].split('=', 1)[1].rstrip(';')
    high = json.loads(re.sub(r'([,{])(extreme|savage|ultimate):', r'\1"\2":', high))
    register('normal-raid', (name for group in normal.values() for name in group['items']))
    register('alliance-raid', (name for group in alliance.values() for name in group))
    register('high-end', (name for tier in high.values() for group in tier.values() for name in group))
    raids = data('battle-duty-rewards')
    if set(routes) != set(raids):
        raise ValueError(set(routes) ^ set(raids))
    dungeons = data('dungeon-drops')
    groups = json.loads(read('assets/data/dungeons.js').split('=', 1)[1].strip().rstrip(';'))
    register('dungeons', (row[1] for group in groups.values() for row in group['items']))
    rewards = {**dungeons, **raids}
    if set(routes) != set(rewards):
        raise ValueError(set(routes) ^ set(rewards))
    duties, drops = [], {}
    for index, (name, rows) in enumerate(rewards.items()):
        duties.append([routes[name], name])
        for row in rows:
            iid = ids[row['hash']]
            if iid not in items or row.get('id', iid) != iid:
                raise ValueError((name, row))
            sources = drops.setdefault(iid, [])
            if index not in sources:
                sources.append(index)
    return {'duties': duties, 'drops': drops}

if __name__ == '__main__':
    result = build()
    path = DATA / 'reward-index.json'
    path.write_text(json.dumps(result, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(len(result['duties']), 'duties,', len(result['drops']), 'items')
