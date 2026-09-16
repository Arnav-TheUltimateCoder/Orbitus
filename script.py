
import os
import re

with open("src/components/auth/AuthScreen.tsx", "r", encoding="utf-8") as f:
    code = f.read()

# Add framer-motion import
if "framer-motion" not in code:
    code = code.replace("import React", "import { motion } from \"framer-motion\";\nimport React")

# Animate the main modal
code = code.replace(
    "<div className=\"w-full max-w-4xl h-[560px] bg-white rounded-3xl overflow-hidden relative shadow-2xl shadow-black/50 z-10 flex\">",
    "<motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} transition={{ type: \"spring\", duration: 0.6, bounce: 0.2 }} className=\"w-full max-w-4xl h-[560px] bg-white rounded-3xl overflow-hidden relative shadow-2xl shadow-black/50 z-10 flex\">"
)
code = code.replace("</form>\n        </div>", "</form>\n        </motion.div>")

with open("src/components/auth/AuthScreen.tsx", "w", encoding="utf-8") as f:
    f.write(code)
print("AuthScreen updated.")

