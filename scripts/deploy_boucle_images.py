import os
import shutil
import glob
from PIL import Image

dl_dir = r"C:\Users\Dr Princa\Downloads"
lp_boucle_dir = r"D:\Work\bazaar\LP\Boucle"
public_dir = r"D:\Work\bazaar\public\products"

os.makedirs(lp_boucle_dir, exist_ok=True)
os.makedirs(public_dir, exist_ok=True)

files = [f for f in os.listdir(dl_dir) if ".jpeg_" in f and f.endswith(".jpg")]

def get_num(fname):
    prefix = fname.split(".jpeg_")[0]
    try:
        return int(prefix)
    except:
        return 999

files.sort(key=get_num)
print(f"Found {len(files)} generated boucle images in Downloads.")

copied = 0
for idx, fname in enumerate(files, start=1):
    src_path = os.path.join(dl_dir, fname)
    seq_name = f"bazaar_boucle_{idx:02d}.jpg"
    
    # 1. Copy to LP backup
    shutil.copy2(src_path, os.path.join(lp_boucle_dir, fname))
    shutil.copy2(src_path, os.path.join(lp_boucle_dir, seq_name))
    
    # 2. Copy to public/products
    dest_public = os.path.join(public_dir, seq_name)
    shutil.copy2(src_path, dest_public)
    
    # Verify image validity
    with Image.open(dest_public) as im:
        w, h = im.size
    
    print(f"[{idx:02d}/54] {fname} -> {seq_name} ({w}x{h})")
    copied += 1

print(f"\n🎉 Successfully deployed {copied} Boucle images to public/products and LP/Boucle!")
