import re

with open('src/app/auth/login/page.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add THEMES array and Palette icon
content = content.replace('import { \n  Mail, ', 'import { \n  Palette,\n  Mail, ')
content = content.replace('export default function LoginPage() {', '''const THEMES = [
  { id: 'midnight', name: 'Midnight', bg: 'bg-[#0a0118]', isDark: true, orbs: ['bg-violet-600/30', 'bg-blue-600/30', 'bg-emerald-500/20'] },
  { id: 'daylight', name: 'Daylight', bg: 'bg-slate-100', isDark: false, orbs: ['bg-sky-400/50', 'bg-emerald-400/50', 'bg-blue-400/50'] },
  { id: 'ocean', name: 'Ocean Glass', bg: 'bg-gradient-to-br from-blue-950 to-slate-900', isDark: true, orbs: ['bg-cyan-500/20', 'bg-blue-500/20', 'bg-teal-500/20'] },
  { id: 'sunset', name: 'Sunset Glass', bg: 'bg-gradient-to-br from-orange-50 to-rose-100', isDark: false, orbs: ['bg-orange-400/40', 'bg-rose-400/40', 'bg-yellow-400/40'] },
];

export default function LoginPage() {
  const [themeIndex, setThemeIndex] = useState(0);
  const activeTheme = THEMES[themeIndex];
''')

# 2. Main wrapper
content = content.replace('<div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0a0118] font-sans">',
'<div className={`relative min-h-screen flex items-center justify-center overflow-hidden ${activeTheme.bg} font-sans transition-colors duration-1000 ${activeTheme.isDark ? \'dark\' : \'\'}`}>')

# 3. Orbs
content = content.replace('bg-violet-600/30', '${activeTheme.orbs[0]}')
content = content.replace('bg-blue-600/30', '${activeTheme.orbs[1]}')
content = content.replace('bg-emerald-500/20', '${activeTheme.orbs[2]}')

# 4. Main Container bg
content = content.replace('bg-[#0b0e14] rounded-[2rem] overflow-hidden shadow-[0_0_50px_-12px_rgba(0,0,0,0.8)] border border-white/5',
'bg-white/60 dark:bg-black/60 backdrop-blur-3xl rounded-[2rem] overflow-hidden shadow-[0_8px_32px_0_rgba(31,38,135,0.15)] border border-white/40 dark:border-white/10')

# 5. Form panels bg
content = content.replace('bg-[#0b0e14] ${isSignUp', 'bg-transparent ${isSignUp')

# 6. Text colors
content = content.replace('text-white', 'text-slate-900 dark:text-white')
content = content.replace('text-neutral-500', 'text-slate-500 dark:text-neutral-400')
content = content.replace('text-neutral-600', 'text-slate-400 dark:text-neutral-500')
content = content.replace('text-neutral-400', 'text-slate-500 dark:text-neutral-400')
content = content.replace('border-white/10', 'border-slate-300 dark:border-white/10')
content = content.replace('bg-white/5', 'bg-black/5 dark:bg-white/5')
content = content.replace('hover:bg-white/10', 'hover:bg-black/10 dark:hover:bg-white/10')

# Exceptions for buttons and overlay text that must stay white
content = content.replace('text-slate-900 dark:text-white mb-6', 'text-white mb-6')
content = content.replace('text-slate-900 dark:text-white text-[15px]', 'text-white text-[15px]')
content = content.replace('bg-[#00c49a] text-slate-900 dark:text-white', 'bg-[#00c49a] text-white')
content = content.replace('border-[2px] border-white bg-transparent', 'border-[2px] border-white bg-transparent text-white')
content = content.replace('text-[40px] font-extrabold text-slate-900 dark:text-white', 'text-[40px] font-extrabold text-white')
content = content.replace('font-bold tracking-[0.15em] text-slate-900 dark:text-white', 'font-bold tracking-[0.15em] text-white')
content = content.replace('text-xs font-bold text-slate-900 dark:text-white transition-all hover:bg-[#00a884]', 'text-xs font-bold text-white transition-all hover:bg-[#00a884]')

# SVG icon colors inside buttons
content = content.replace('fill="#fff"', 'fill="currentColor" className="text-slate-700 dark:text-white"')
content = content.replace('text-slate-900 dark:text-white transition-colors', 'text-slate-700 dark:text-white transition-colors')

# 7. Input styles
content = content.replace('border-slate-300 dark:border-white/10 bg-transparent py-2', 'border-slate-300 dark:border-white/10 bg-white/50 dark:bg-black/20 py-2')
content = content.replace('border-slate-300 dark:border-white/10 bg-transparent py-2.5', 'border-slate-300 dark:border-white/10 bg-white/50 dark:bg-black/20 py-2.5')

# 8. Add Theme Toggle Button
theme_btn = '''
      {/* Theme Toggle */}
      <button 
        onClick={() => setThemeIndex((prev) => (prev + 1) % THEMES.length)}
        className="absolute bottom-6 left-6 z-[200] flex items-center gap-2 px-4 py-2 rounded-full bg-white/40 dark:bg-black/40 backdrop-blur-xl border border-white/50 dark:border-white/10 shadow-lg text-slate-700 dark:text-white transition-all hover:scale-105"
      >
        <Palette className="h-4 w-4" />
        <span className="text-xs font-bold">{activeTheme.name}</span>
      </button>

      {/* Main Container */}
'''
content = content.replace('{/* Main Container */}', theme_btn)

with open('src/app/auth/login/page.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

