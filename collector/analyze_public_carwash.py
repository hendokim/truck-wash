# 행정안전부 세차장정보 CSV(CP949)에서 화물차 세차장 신호를 세어 보는 분석 스크립트예요.
# 받기: https://file.localdata.go.kr/file/car_wash_info/info (세차장정보.csv)
# 실행: python3 collector/analyze_public_carwash.py 세차장정보.csv
# 결과 정리: docs/research/public-carwash-data.md
import csv, sys, re, collections, json

rows = list(csv.DictReader(open(sys.argv[1], encoding='cp949', errors='replace')))
C = collections.Counter
N = len(rows)

def show(title, counter, n=25):
    print(f"\n## {title}")
    for k, v in counter.most_common(n):
        print(f"  {v:6d}  {k}")

show('사업장업종명', C(r['사업장업종명'] for r in rows), 30)
show('세차유형', C(r['세차유형'] for r in rows), 30)

# 좌표 이상치
def coord_ok(r):
    try:
        la, lo = float(r['WGS84위도']), float(r['WGS84경도'])
    except ValueError:
        return False
    return 33 <= la <= 39 and 124 <= lo <= 132 and len(r['WGS84위도'].split('.')[-1]) >= 4
print('\n좌표 정상(소수점 4자리 이상, 국내 범위):', sum(coord_ok(r) for r in rows), '/', N)

# 이름 신호
TRUCK = re.compile(r'대형|화물|트럭|추레라|트레일러|카고|덤프|탑차|윙바디|중장비|중기|특수차|대형차|버스세차|화물차')
OPERATOR = re.compile(r'운수|물류|여객|교통|버스|레미콘|콘크리트|아스콘|건설|중공업|산업|로지스|택배|운송|화물터미널|차고지|공영차고|휴게소|공사|㈜|\(주\)|주식회사|조합')
FUEL = re.compile(r'주유소|충전소|에너지|오일|석유|SK|GS|S-OIL|에쓰오일|현대오일')

name_truck = [r for r in rows if TRUCK.search(r['사업장명'])]
name_oper = [r for r in rows if OPERATOR.search(r['사업장명'])]
price_truck = [r for r in rows if re.search(r'대형|화물|트럭|톤|버스|승합', r['세차요금정보'])]
type_truck = [r for r in rows if re.search(r'대형|화물|트럭|버스', r['세차유형'] + r['사업장업종명'])]
print('\n## 신호별 건수')
print('  이름에 화물차 단어:', len(name_truck))
print('  이름이 운수·물류·버스·레미콘·건설 등 회사(자체 세차시설 가능성):', len(name_oper))
print('  요금정보에 대형/화물/톤/버스:', len(price_truck))
print('  세차유형·업종에 대형/화물/버스:', len(type_truck))
print('  이름이 주유소 계열:', sum(1 for r in rows if FUEL.search(r['사업장명'])))

kw = C()
for r in name_truck:
    for m in TRUCK.findall(r['사업장명']):
        kw[m] += 1
show('이름 화물차 단어 빈도', kw)

kw2 = C()
for r in name_oper:
    for m in OPERATOR.findall(r['사업장명']):
        kw2[m] += 1
show('이름 회사 단어 빈도', kw2)

print('\n## 이름에 화물차 단어 샘플 40')
for r in name_truck[:40]:
    print('  ', r['사업장명'], '|', r['시도명'], r['시군구명'], '|', r['사업장업종명'], '|', r['세차유형'], '|', r['세차요금정보'][:30])

print('\n## 요금정보에 대형/화물 샘플 20')
for r in price_truck[:20]:
    print('  ', r['사업장명'], '|', r['시군구명'], '|', r['세차요금정보'][:60])

print('\n## 회사 이름 샘플 30')
import random
random.seed(1)
for r in random.sample(name_oper, min(30, len(name_oper))):
    print('  ', r['사업장명'], '|', r['시도명'], r['시군구명'], '|', r['사업장업종명'])

# 시도별: 전체 / 이름 화물차
strong = {r['관리번호'] for r in name_truck} | {r['관리번호'] for r in price_truck} | {r['관리번호'] for r in type_truck}
by = C(r['시도명'] for r in rows)
bys = C(r['시도명'] for r in rows if r['관리번호'] in strong)
print('\n## 시도별 전체 / 강한 신호(이름·요금·유형)')
for k, v in by.most_common():
    print(f"  {k}: {v} / {bys[k]}")

# 경기 남부
GS = ['평택시', '안성시', '용인시', '이천시', '화성시', '오산시', '여주시']
print('\n## 경기 남부 시군별 전체 / 강한 신호')
for g in GS:
    a = [r for r in rows if r['시도명'] == '경기도' and r['시군구명'].startswith(g)]
    print(f"  {g}: {len(a)} / {sum(1 for r in a if r['관리번호'] in strong)}")
print('\n강한 신호 합계:', len(strong))
