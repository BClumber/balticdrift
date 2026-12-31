# Run after changing anything in quest/ or the app: rewrites the offline file list and both cache names in sw.js
set -e; cd "$(dirname "$0")/.."
python3 - <<'P'
import re,os
f=sorted(os.path.join(d,x) for d,_,n in os.walk('quest') for x in n if not x.startswith('.'))
s=open('sw.js').read();s,n=re.subn(r"Q=\[[^\]]*\]",'Q=['+','.join("'%s'"%x for x in f)+']',s);assert n==1;open('sw.js','w').write(s);print(len(f),'files saved for offline')
P
q=$(find quest -type f -print0 | sort -z | xargs -0 cat | sha1sum | cut -c1-8); sed -i -E "s/baltic-quest-[0-9a-f]{8}'/baltic-quest-$q'/" sw.js
h=$( (git ls-files -z; git ls-files -zo --exclude-standard) | grep -zv -e '^sw.js$' -e '^quest-src/' | xargs -0 sha1sum | sha1sum | cut -c1-8); sed -i -E "s/baltic-drift-[0-9a-f]{8}'/baltic-drift-$h'/" sw.js; node --check sw.js; grep -oE "baltic-(drift|quest)-[0-9a-f]{8}" sw.js
