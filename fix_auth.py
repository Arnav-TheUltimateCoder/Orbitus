
import os

with open("src/components/auth/AuthScreen.tsx", "r", encoding="utf-8") as f:
    code = f.read()

code = code.replace("import React, { useState } from \"react\";", "import React, { useState } from \"react\";\nimport { motion, AnimatePresence } from \"framer-motion\";")

# Find the main container
code = code.replace(
    "<div className=\"w-full max-w-4xl h-[560px] bg-white rounded-3xl overflow-hidden relative shadow-2xl shadow-black/50 z-10 flex\">",
    "<motion.div initial={{ scale: 0.95, opacity: 0, y: 15 }} animate={{ scale: 1, opacity: 1, y: 0 }} transition={{ type: \"spring\", stiffness: 300, damping: 24 }} className=\"w-full max-w-4xl h-[560px] bg-white rounded-3xl overflow-hidden relative shadow-2xl shadow-black/50 z-10 flex\">"
)

# Fix the closing tag. We look for the last closing div of that container.
# It ends right before {/* Floating Role Selector */} or similar, or we can just replace the specific div closing tag.
# Actually, it's safer to use regex to find the matching closing tag, or simply replace the <div ... flex"> with motion.div and replace the corresponding </div> with </motion.div>.

