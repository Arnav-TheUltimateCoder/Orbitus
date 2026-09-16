
import os

with open("src/components/landing/OrbitusLanding.tsx", "r", encoding="utf-8") as f:
    landing_code = f.read()

# Make sections motion divs
landing_code = landing_code.replace("<main ", "<motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} ")
landing_code = landing_code.replace("className=\"grid lg:grid-cols-2", "as={motion.div} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className=\"grid lg:grid-cols-2")

# We can be safer by just replacing the file with a fully animated version.

