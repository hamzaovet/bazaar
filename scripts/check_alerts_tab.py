with open(r'D:\Work\bazaar\app\ashraf\page.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if 'activeTab === "alerts"' in l or 'activeTab === \'alerts\'' in l:
        print(''.join(lines[i:i+50]))
        break
