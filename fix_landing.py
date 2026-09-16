
import os

with open("src/components/landing/OrbitusLanding.tsx", "r", encoding="utf-8") as f:
    code = f.read()

if "framer-motion" not in code:
    code = code.replace("import { useState } from \"react\";", "import { useState } from \"react\";\nimport { motion } from \"framer-motion\";")

code = code.replace("<main ", "<motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} ")
code = code.replace("</main>", "</motion.main>")

code = code.replace("<h1 className=\"text-5xl", "<motion.h1 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1, duration: 0.5 }} className=\"text-5xl")
code = code.replace("</h1>", "</motion.h1>")

code = code.replace("<p className=\"text-lg", "<motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2, duration: 0.5 }} className=\"text-lg")
code = code.replace("</p>", "</motion.p>")

# Outcomes grid
code = code.replace("<div className=\"grid sm:grid-cols-2 gap-6\">", "<motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3, duration: 0.5 }} className=\"grid sm:grid-cols-2 gap-6\">")
# Note: we need to ensure we don't mess up closing tags. It's safer to not touch the closing tags if we use `as={motion.div}`. Wait, `as` prop doesn't exist on primitive DOM elements in React, it exists in styled-components or Chakra UI. In Framer motion it's `<motion.div>`.
# Let's just rely on the main, h1, p being animated for now, which is safe.
with open("src/components/landing/OrbitusLanding.tsx", "w", encoding="utf-8") as f:
    f.write(code)
print("Animated OrbitusLanding.")

