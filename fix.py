import re

with open('src/app/auth/login/page.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix THEMES array
content = content.replace('${activeTheme.orbs[0]}', 'bg-violet-600/30', 1)
content = content.replace('${activeTheme.orbs[1]}', 'bg-blue-600/30', 1)
content = content.replace('${activeTheme.orbs[2]}', 'bg-emerald-500/20', 1)

# Fix classNames
content = content.replace('className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full ${activeTheme.orbs[0]} blur-[120px] animate-pulse"',
'className={`absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full blur-[120px] animate-pulse transition-colors duration-1000 ${activeTheme.orbs[0]}`}')

content = content.replace('className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full ${activeTheme.orbs[1]} blur-[120px] animate-pulse"',
'className={`absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full blur-[120px] animate-pulse transition-colors duration-1000 ${activeTheme.orbs[1]}`}')

content = content.replace('className="absolute top-[20%] left-[60%] w-[30vw] h-[30vw] rounded-full ${activeTheme.orbs[2]} blur-[100px] animate-pulse"',
'className={`absolute top-[20%] left-[60%] w-[30vw] h-[30vw] rounded-full blur-[100px] animate-pulse transition-colors duration-1000 ${activeTheme.orbs[2]}`}')

with open('src/app/auth/login/page.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
