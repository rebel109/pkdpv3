from pypdf import PdfReader
from pathlib import Path
import re

root = Path(r'c:\Users\mufal\Videos\pkdp_v2\backend\uploads')
results = []

for p in sorted(root.glob('*.pdf')):
    try:
        r = PdfReader(str(p))
        text_parts = []
        for pg in r.pages:
            text_parts.append(pg.extract_text() or '')
        text = '\n'.join(text_parts)
        low = text.lower()

        nums = [int(m.group(1)) for m in re.finditer(r'(?m)^\s*(\d{1,3})\s*[\.)]', text)]
        max_num = max(nums) if nums else 0
        count_num = len(nums)

        has_video = ('video praktik mengajar' in low) or ('pembuatan video' in low)
        has_instrumen = 'instrumen' in low
        has_rubrik = 'rubrik' in low

        results.append({
            'file': p.name,
            'pages': len(r.pages),
            'max_num': max_num,
            'count_num': count_num,
            'has_video': has_video,
            'has_instrumen': has_instrumen,
            'has_rubrik': has_rubrik,
            'text_len': len(text)
        })
    except Exception:
        continue

# prioritize likely candidates
ranked = sorted(results, key=lambda x: (
    -(1 if x['has_video'] else 0),
    -(1 if x['has_instrumen'] else 0),
    -x['max_num'],
    -x['count_num'],
    -x['text_len']
))

print('TOTAL_SCANNED', len(ranked))
for r in ranked[:40]:
    print(f"{r['file']} | pages={r['pages']} | max_num={r['max_num']} | count_num={r['count_num']} | video={r['has_video']} | instrumen={r['has_instrumen']} | rubrik={r['has_rubrik']} | text_len={r['text_len']}")
