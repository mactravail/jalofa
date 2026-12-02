# Génère le favicon et les icônes du site depuis la tête JALOFA (iconO.png de l'app).
# Usage : python scripts/gen_favicon.py "D:/jalofa logistic/assets/brand/iconO.png"
import sys
from PIL import Image
import numpy as np

src = Image.open(sys.argv[1]).convert('RGBA')
arr = np.array(src).astype(int)
a = arr[:, :, :3].max(axis=2) * arr[:, :, 3] // 255  # luminosité visible (ignore le halo sombre)
ys, xs = np.where(a > 90)
head = src.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))


def on_square(size, frac, bg=(0, 0, 0, 255)):
    big = size * 4
    c = Image.new('RGBA', (big, big), bg)
    k = big * frac / max(head.size)  # agrandit ou réduit (thumbnail n'agrandit jamais)
    s = head.resize((round(head.width * k), round(head.height * k)), Image.LANCZOS)
    c.alpha_composite(s, ((big - s.width) // 2, (big - s.height) // 2 + int(big * 0.02)))
    return c.resize((size, size), Image.LANCZOS)


on_square(256, 0.96).save('src/app/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
on_square(512, 0.90).convert('RGB').save('src/app/icon.png', optimize=True)
on_square(180, 0.84).convert('RGB').save('src/app/apple-icon.png', optimize=True)
on_square(192, 0.90).convert('RGB').save('public/icon-192.png', optimize=True)
on_square(512, 0.90).convert('RGB').save('public/icon-512.png', optimize=True)
on_square(512, 0.62).convert('RGB').save('public/icon-maskable-512.png', optimize=True)
print('ok', head.size)
