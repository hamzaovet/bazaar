import os
import shutil
from PIL import Image

dl_dir = r"C:\Users\Dr Princa\Downloads"
public_dir = r"D:\Work\bazaar\public\products"
lp_out_dir = r"D:\Work\bazaar\LP\Collections\Outputs"
os.makedirs(lp_out_dir, exist_ok=True)
os.makedirs(public_dir, exist_ok=True)

# 15 generated images in order of creation
files = [os.path.join(dl_dir, f) for f in os.listdir(dl_dir) if f.lower().endswith(".jpg")]
files = [f for f in files if os.path.getmtime(f) > 1764537600] # after 11:20 PM
files.sort(key=os.path.getmtime)

print(f"Found {len(files)} files to deploy.")

deployed = []
for idx, src in enumerate(files, 1):
    num_str = f"{idx:02d}"
    
    # Target file names
    target_outfit = f"bazaar_outfit_{num_str}.jpg"
    target_combo = f"bazaar_combo_{num_str}.jpg"
    
    # 1. Copy to LP backup
    shutil.copy2(src, os.path.join(lp_out_dir, target_outfit))
    
    # 2. Copy to public/products
    dest_outfit = os.path.join(public_dir, target_outfit)
    dest_combo = os.path.join(public_dir, target_combo)
    shutil.copy2(src, dest_outfit)
    shutil.copy2(src, dest_combo)
    
    with Image.open(dest_outfit) as im:
        w, h = im.size
    
    print(f"[{num_str}/15] {os.path.basename(src)} -> {target_outfit} ({w}x{h})")
    deployed.append(target_outfit)

print(f"\n🎉 Successfully deployed all {len(deployed)} outfit images to public/products and LP/Collections/Outputs!")
