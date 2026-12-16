"""Check Calgary building safety report against the shipped snapshot. Stdlib plus Node.
Use a saved city page as argv[1] or fetch the official page. Never auto-publish.
"""
import sys, csv, re, json, subprocess, urllib.request
from html.parser import HTMLParser
from pathlib import Path

class Tables(HTMLParser):
    def __init__(self):
        super().__init__()
        self.rows, self.cell, self.row = [], None, []
    def handle_starttag(self, tag, attrs):
        if tag == 'tr':
            self.row = []
        if tag in ('th','td'):
            self.cell = []
    def handle_data(self, data):
        if self.cell is not None:
            self.cell.append(data)
    def handle_endtag(self, tag):
        if tag in ('th','td') and self.cell is not None:
            self.row.append(' '.join(' '.join(self.cell).split()))
            self.cell = None
        if tag == 'tr' and self.row:
            self.rows.append(self.row)

def extract(html):
    parser = Tables()
    parser.feed(html)
    parsed = []
    for row in parser.rows:
        if len(row)!=4 or not re.search(r'\d',row[1]) or '%' not in row[2]:
            continue
        nums=[re.search(r'(\d+(?:\.\d+)?)\s*%?$',s) for s in row[1:]]
        if all(nums):
            target,share,avg=[float(n[1]) for n in nums]
            if target<=0 or not 0<=share<=100:
                raise ValueError('Invalid source measure')
            parsed.append((row[0],avg,target,share))
    return parsed, [r for r in parser.rows if any('average days' in x.lower() for x in r)]

def review(html, baseline):
    parsed, headers = extract(html)
    if not headers or not parsed:
        raise ValueError('No report header or numeric rows. Review the page structure.')
    labels=['infill.*start construction','infill.*permit issued','greenfield.*start construction','greenfield.*permit issued','new project.*low complexity.*rowhouse','new project.*high complexity.*apartment','improvements.*interior/exterior','improvements.*low complexity.*deck','improvements.*high complexity.*addition']
    ids=['start-infill','infill','start-green','green','row','apt','modify','deck','addition']
    print('Check period and definitions before updating:', headers, file=sys.stderr)
    writer=csv.writer(sys.stdout)
    writer.writerow(['id','baseline_period','baseline_days','new_days','target','within_percent','review'])
    for key,pattern in zip(ids,labels):
        old=baseline[key]
        hits=[r for r in parsed if re.search(pattern,r[0],re.I)]
        if len(hits)!=1:
            writer.writerow([key,old['period'],old['value'],'','','','missing or ambiguous'])
            continue
        vals=hits[0][1:]
        status='values unchanged' if vals==(old['value'],old['target'],old['share']) else 'values changed'
        writer.writerow([key,old['period'],old['value'],*vals,status])

if __name__=='__main__':
    records=json.loads(subprocess.check_output(['node','-p','JSON.stringify(require("./data.js").records)'],cwd=Path(__file__).resolve().parent))
    baseline={r['id']:r for r in records if r['s']=='cb'}
    if len(sys.argv)>1:
        html=Path(sys.argv[1]).read_text(encoding='utf8')
    else:
        with urllib.request.urlopen(baseline['infill']['url'],timeout=15) as response:
            html=response.read().decode('utf8')
    review(html,baseline)
