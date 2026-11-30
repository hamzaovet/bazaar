import os
import sys
import subprocess
import wave
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import arabic_reshaper
from bidi.algorithm import get_display
import imageio_ffmpeg

def ar(text):
    return get_display(arabic_reshaper.reshape(text))

def ease_in_out(t):
    return t * t * (3 - 2 * t)

def create_radial_gradient(w, h, center_color=(45, 38, 20), edge_color=(10, 10, 14)):
    # Create low-res radial gradient and scale up for speed
    gw, gh = w // 4, h // 4
    y, x = np.ogrid[:gh, :gw]
    cx, cy = gw / 2.0, gh / 2.0
    dist = np.sqrt((x - cx) ** 2 + ((y - cy) * 0.7) ** 2)
    max_dist = np.sqrt(cx ** 2 + (cy * 0.7) ** 2)
    factor = np.clip(dist / max_dist, 0.0, 1.0)[:, :, None]
    
    c_center = np.array(center_color, dtype=np.float32)
    c_edge = np.array(edge_color, dtype=np.float32)
    grad = (c_center * (1.0 - factor) + c_edge * factor).astype(np.uint8)
    
    img = Image.fromarray(grad).resize((w, h), Image.Resampling.BILINEAR)
    return img

def generate_soundtrack(out_wav, dur=14.0, sr=44100):
    total_samples = int(sr * dur)
    audio_l = np.zeros(total_samples, dtype=np.float32)
    audio_r = np.zeros(total_samples, dtype=np.float32)
    
    bpm = 110.0
    beat_len = 60.0 / bpm
    t_beat = np.arange(0, dur, beat_len)
    
    # 1. 808 Sub Kick
    kick_dur = 0.38
    kick_t = np.linspace(0, kick_dur, int(sr * kick_dur), endpoint=False)
    kick_env = np.exp(-kick_t * 11)
    kick_freq = 70 * np.exp(-kick_t * 20) + 38
    kick_wave = np.sin(2 * np.pi * kick_freq * kick_t) * kick_env * 0.88
    
    for i, b_time in enumerate(t_beat):
        # Kick on beat 0, 1.5, 2, 3.5 (syncopated modern drill/fashion beat)
        if i % 2 == 0:
            start_idx = int(b_time * sr)
            end_idx = min(start_idx + len(kick_wave), total_samples)
            audio_l[start_idx:end_idx] += kick_wave[:end_idx-start_idx]
            audio_r[start_idx:end_idx] += kick_wave[:end_idx-start_idx]
            
    # 2. Luxury Snare / Rimshot
    snare_dur = 0.22
    snare_t = np.linspace(0, snare_dur, int(sr * snare_dur), endpoint=False)
    snare_noise = np.random.uniform(-1, 1, len(snare_t)) * np.exp(-snare_t * 26)
    snare_tone = np.sin(2 * np.pi * 210 * snare_t) * np.exp(-snare_t * 32)
    snare_wave = (snare_noise * 0.65 + snare_tone * 0.35) * 0.58
    
    for i, b_time in enumerate(t_beat):
        if i % 2 == 1:
            start_idx = int(b_time * sr)
            end_idx = min(start_idx + len(snare_wave), total_samples)
            audio_l[start_idx:end_idx] += snare_wave[:end_idx-start_idx] * 0.95
            audio_r[start_idx:end_idx] += snare_wave[:end_idx-start_idx] * 0.95
            
    # 3. Trap Hi-Hats with rolling triplets at transition bars
    hat_dur = 0.05
    hat_t = np.linspace(0, hat_dur, int(sr * hat_dur), endpoint=False)
    hat_wave = np.random.uniform(-1, 1, len(hat_t)) * np.exp(-hat_t * 80) * 0.20
    
    t_eighth = np.arange(0, dur, beat_len / 2.0)
    for b_time in t_eighth:
        start_idx = int(b_time * sr)
        end_idx = min(start_idx + len(hat_wave), total_samples)
        audio_l[start_idx:end_idx] += hat_wave[:end_idx-start_idx] * 0.8
        audio_r[start_idx:end_idx] += hat_wave[:end_idx-start_idx] * 1.0
        
    # 4. Ambient Minor Chord Drone (Deep Luxury Atmosphere)
    t_full = np.linspace(0, dur, total_samples, endpoint=False)
    pad = (
        np.sin(2 * np.pi * 146.83 * t_full) * 0.08 +  # D3
        np.sin(2 * np.pi * 174.61 * t_full) * 0.07 +  # F3
        np.sin(2 * np.pi * 220.00 * t_full) * 0.06 +  # A3
        np.sin(2 * np.pi * 261.63 * t_full) * 0.05    # C4
    ) * (1.0 + 0.12 * np.sin(2 * np.pi * 0.35 * t_full))
    audio_l += pad
    audio_r += pad
    
    # 5. Transition Whooshes
    for trans_time in [2.3, 5.8, 9.3]:
        w_dur = 0.65
        w_t = np.linspace(0, w_dur, int(sr * w_dur), endpoint=False)
        whoosh = np.random.uniform(-1, 1, len(w_t)) * np.sin(np.pi * w_t / w_dur) ** 2 * 0.45
        start_idx = int(trans_time * sr)
        end_idx = min(start_idx + len(whoosh), total_samples)
        audio_l[start_idx:end_idx] += whoosh[:end_idx-start_idx]
        audio_r[start_idx:end_idx] += whoosh[:end_idx-start_idx]
        
    # Normalize & write
    max_val = max(np.max(np.abs(audio_l)), np.max(np.abs(audio_r)), 1e-4)
    audio_l = (audio_l / max_val * 0.94 * 32767).astype(np.int16)
    audio_r = (audio_r / max_val * 0.94 * 32767).astype(np.int16)
    
    stereo = np.empty((total_samples * 2,), dtype=np.int16)
    stereo[0::2] = audio_l
    stereo[1::2] = audio_r
    
    with wave.open(out_wav, 'wb') as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(stereo.tobytes())
    print("✓ Audio track generated at:", out_wav)

def main():
    W, H = 1080, 1920
    FPS = 30
    DURATION = 14.0
    TOTAL_FRAMES = int(FPS * DURATION)
    
    out_dir = r"D:\Work\bazaar\public\reels"
    os.makedirs(out_dir, exist_ok=True)
    out_wav = os.path.join(out_dir, "bazaar_soundtrack.wav")
    out_mp4 = os.path.join(out_dir, "bazaar_outfit_reel_01.mp4")
    
    # 1. Generate Audio
    generate_soundtrack(out_wav, dur=DURATION)
    
    # 2. Load Assets
    jacket_path = r"D:\Work\bazaar\public\products\bazaar_jacket_01.jpg"
    jeans_path = r"D:\Work\bazaar\public\products\bazaar_jeans_01.jpg"
    
    jacket_img = Image.open(jacket_path).convert("RGBA")
    jeans_img = Image.open(jeans_path).convert("RGBA")
    
    # 3. Load Fonts
    font_paths = {
        "title": r"C:\Windows\Fonts\segoeuib.ttf",
        "body": r"C:\Windows\Fonts\arialbd.ttf",
        "sub": r"C:\Windows\Fonts\tahomabd.ttf",
    }
    f_huge = ImageFont.truetype(font_paths["title"], 68)
    f_large = ImageFont.truetype(font_paths["title"], 48)
    f_med = ImageFont.truetype(font_paths["body"], 34)
    f_small = ImageFont.truetype(font_paths["sub"], 26)
    f_tiny = ImageFont.truetype(font_paths["sub"], 20)
    
    # Base background
    base_bg = create_radial_gradient(W, H, center_color=(42, 34, 18), edge_color=(8, 8, 12))
    
    # Generate golden particle seeds
    np.random.seed(42)
    num_particles = 45
    particles_x = np.random.uniform(50, W - 50, num_particles)
    particles_y = np.random.uniform(50, H - 50, num_particles)
    particles_speed = np.random.uniform(25, 65, num_particles)
    particles_size = np.random.uniform(2, 6, num_particles)
    particles_alpha = np.random.uniform(120, 240, num_particles)
    
    # Setup FFmpeg pipe
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    cmd = [
        ffmpeg_exe,
        "-y",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-s", f"{W}x{H}",
        "-pix_fmt", "rgb24",
        "-r", str(FPS),
        "-i", "-",  # Video input from stdin
        "-i", out_wav,  # Audio input from file
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-preset", "fast",
        "-crf", "18",
        "-c:a", "aac",
        "-b:a", "192k",
        "-shortest",
        out_mp4
    ]
    
    print(f"🎬 Starting video rendering: {TOTAL_FRAMES} frames ({DURATION}s @ {FPS}fps)...")
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    
    for frame_idx in range(TOTAL_FRAMES):
        t = frame_idx / float(FPS)
        
        # 1. Background
        frame = base_bg.copy()
        draw = ImageDraw.Draw(frame)
        
        # 2. Draw Floating Golden Particles
        for p in range(num_particles):
            py = (particles_y[p] - t * particles_speed[p]) % H
            px = particles_x[p] + math.sin(t * 1.5 + p) * 15
            sz = particles_size[p]
            col = (235, 185, 55, int(particles_alpha[p]))
            draw.ellipse([px - sz, py - sz, px + sz, py + sz], fill=(235, 185, 55))
            
        # 3. Top Progress Bar (Reels / Stories style)
        progress = frame_idx / float(TOTAL_FRAMES)
        draw.rectangle([0, 0, W, 8], fill=(30, 30, 38))
        draw.rectangle([0, 0, int(W * progress), 8], fill=(235, 185, 55))
        
        # 4. Top Header & Watermark
        draw.rounded_rectangle([W//2 - 240, 28, W//2 + 240, 78], radius=25, fill=(12, 12, 18, 220), outline=(235, 185, 55), width=2)
        top_txt = ar("👑 BAZAAR CASUAL WEAR VIP • عباس العقاد")
        draw.text((W//2, 53), top_txt, fill=(235, 185, 55), font=f_tiny, anchor="mm")
        
        # ═══════════════════════════════════════════════════════════
        # SCENE 1: HOOK & INTRO (0.0s - 2.5s / frames 0 - 75)
        # ═══════════════════════════════════════════════════════════
        if t < 2.5:
            intro_alpha = min(1.0, t / 0.5)
            # Royal Crown Emblem
            draw.text((W//2, 520), "👑", fill=(255, 215, 0), font=ImageFont.truetype(font_paths["title"], 130), anchor="mm")
            
            # Brand Big Title
            draw.text((W//2, 690), "BAZAAR", fill=(245, 195, 65), font=f_huge, anchor="mm")
            draw.text((W//2, 765), "CASUAL WEAR VIP", fill=(255, 255, 255), font=f_med, anchor="mm")
            
            # Gold Divider Bar
            draw.line([W//2 - 180, 815, W//2 + 180, 815], fill=(235, 185, 55), width=3)
            
            # Hook Badge Box
            card_w, card_h = 760, 290
            cx, cy = W//2, 1020
            draw.rounded_rectangle([cx - card_w//2, cy - card_h//2, cx + card_w//2, cy + card_h//2], radius=32, fill=(18, 16, 24), outline=(235, 185, 55), width=3)
            
            hook_tag = ar("🔥 تنسيق الأسبوع الملكي • OUTFIT OF THE DAY")
            draw.text((cx, cy - 75), hook_tag, fill=(255, 215, 0), font=f_small, anchor="mm")
            
            hook_h1 = ar("طقم شتوي كاجوال متناسق 100%")
            draw.text((cx, cy), hook_h1, fill=(255, 255, 255), font=f_large, anchor="mm")
            
            hook_sub = ar("جاكيت بومبر فاخر × بنطلون جينز كلاسيك رويال")
            draw.text((cx, cy + 70), hook_sub, fill=(200, 200, 210), font=f_small, anchor="mm")
            
            # Swipe Indicator
            draw.text((W//2, 1620), ar("اسحب للمعاينة الكاملة ▼"), fill=(235, 185, 55), font=f_small, anchor="mm")

        # ═══════════════════════════════════════════════════════════
        # SCENE 2: THE STATEMENT JACKET (2.5s - 6.0s / frames 75 - 180)
        # ═══════════════════════════════════════════════════════════
        elif t < 6.0:
            st = t - 2.5
            fade = min(1.0, st / 0.4)
            
            # Ken Burns Zoom & Subtle Floating Bob
            scale = 1.0 + st * 0.025
            bob = math.sin(st * 2.2) * 14
            
            # Resize and paste Jacket
            jw, jh = int(720 * scale), int(960 * scale)
            j_scaled = jacket_img.resize((jw, jh), Image.Resampling.LANCZOS)
            
            # Position centered
            pos_x = (W - jw) // 2
            pos_y = int(320 - (jh - 960) / 2 + bob)
            
            # Create drop shadow
            shadow = Image.new("RGBA", (jw + 60, jh + 60), (0, 0, 0, 0))
            s_draw = ImageDraw.Draw(shadow)
            s_draw.rectangle([30, 30, jw + 30, jh + 30], fill=(0, 0, 0, 160))
            shadow = shadow.filter(ImageFilter.GaussianBlur(25))
            frame.paste(shadow, (pos_x - 30, pos_y - 30), shadow)
            frame.paste(j_scaled, (pos_x, pos_y), j_scaled)
            
            # Corner Brackets (Luxury Viewfinder Markings)
            bx1, by1 = pos_x + 10, pos_y + 10
            bx2, by2 = pos_x + jw - 10, pos_y + jh - 10
            blen = 35
            draw.line([bx1, by1, bx1 + blen, by1], fill=(235, 185, 55), width=3)
            draw.line([bx1, by1, bx1, by1 + blen], fill=(235, 185, 55), width=3)
            draw.line([bx2, by1, bx2 - blen, by1], fill=(235, 185, 55), width=3)
            draw.line([bx2, by1, bx2, by1 + blen], fill=(235, 185, 55), width=3)
            draw.line([bx1, by2, bx1 + blen, by2], fill=(235, 185, 55), width=3)
            draw.line([bx1, by2, bx1, by2 - blen], fill=(235, 185, 55), width=3)
            draw.line([bx2, by2, bx2 - blen, by2], fill=(235, 185, 55), width=3)
            draw.line([bx2, by2, bx2, by2 - blen], fill=(235, 185, 55), width=3)
            
            # Bottom Product Details Card
            card_w, card_h = 920, 290
            cx, cy = W//2, 1550
            draw.rounded_rectangle([cx - card_w//2, cy - card_h//2, cx + card_w//2, cy + card_h//2], radius=28, fill=(16, 14, 22), outline=(235, 185, 55), width=2)
            
            # Pill Tag
            draw.rounded_rectangle([cx - 200, cy - 110, cx + 200, cy - 70], radius=15, fill=(235, 185, 55))
            draw.text((cx, cy - 90), ar("القطعة الأولى • TOP STATEMENT"), fill=(10, 10, 14), font=f_tiny, anchor="mm")
            
            # Title & Specs
            draw.text((cx, cy - 35), ar("جاكيت بومبر VIP كوليكشن إيطالي"), fill=(255, 255, 255), font=f_large, anchor="mm")
            draw.text((cx, cy + 20), ar("خامة جلد وصوف نقي • سبيكة بازار الذهبية • تصميم حصري"), fill=(200, 200, 210), font=f_small, anchor="mm")
            
            # Price Badge
            draw.text((cx, cy + 85), ar("السعر: 3,687 ج.م  (فرع عباس العقاد)"), fill=(235, 185, 55), font=f_med, anchor="mm")

        # ═══════════════════════════════════════════════════════════
        # SCENE 3: THE MATCHING PANTS (6.0s - 9.5s / frames 180 - 285)
        # ═══════════════════════════════════════════════════════════
        elif t < 9.5:
            st = t - 6.0
            scale = 1.0 + st * 0.025
            bob = math.sin(st * 2.2) * 14
            
            jw, jh = int(720 * scale), int(960 * scale)
            p_scaled = jeans_img.resize((jw, jh), Image.Resampling.LANCZOS)
            
            pos_x = (W - jw) // 2
            pos_y = int(320 - (jh - 960) / 2 + bob)
            
            shadow = Image.new("RGBA", (jw + 60, jh + 60), (0, 0, 0, 0))
            s_draw = ImageDraw.Draw(shadow)
            s_draw.rectangle([30, 30, jw + 30, jh + 30], fill=(0, 0, 0, 160))
            shadow = shadow.filter(ImageFilter.GaussianBlur(25))
            frame.paste(shadow, (pos_x - 30, pos_y - 30), shadow)
            frame.paste(p_scaled, (pos_x, pos_y), p_scaled)
            
            # Corner Brackets
            bx1, by1 = pos_x + 10, pos_y + 10
            bx2, by2 = pos_x + jw - 10, pos_y + jh - 10
            blen = 35
            draw.line([bx1, by1, bx1 + blen, by1], fill=(235, 185, 55), width=3)
            draw.line([bx1, by1, bx1, by1 + blen], fill=(235, 185, 55), width=3)
            draw.line([bx2, by1, bx2 - blen, by1], fill=(235, 185, 55), width=3)
            draw.line([bx2, by1, bx2, by1 + blen], fill=(235, 185, 55), width=3)
            draw.line([bx1, by2, bx1 + blen, by2], fill=(235, 185, 55), width=3)
            draw.line([bx1, by2, bx1, by2 - blen], fill=(235, 185, 55), width=3)
            draw.line([bx2, by2, bx2 - blen, by2], fill=(235, 185, 55), width=3)
            draw.line([bx2, by2, bx2, by2 - blen], fill=(235, 185, 55), width=3)
            
            # Bottom Product Details Card
            card_w, card_h = 920, 290
            cx, cy = W//2, 1550
            draw.rounded_rectangle([cx - card_w//2, cy - card_h//2, cx + card_w//2, cy + card_h//2], radius=28, fill=(16, 14, 22), outline=(235, 185, 55), width=2)
            
            # Pill Tag
            draw.rounded_rectangle([cx - 200, cy - 110, cx + 200, cy - 70], radius=15, fill=(235, 185, 55))
            draw.text((cx, cy - 90), ar("القطعة الثانية • MATCHING DENIM"), fill=(10, 10, 14), font=f_tiny, anchor="mm")
            
            # Title & Specs
            draw.text((cx, cy - 35), ar("بنطلون جينز كلاسيك رويال"), fill=(255, 255, 255), font=f_large, anchor="mm")
            draw.text((cx, cy + 20), ar("دنيم إيطالي أصلي • خصر مرن ومريح • خياطة متينة فاخرة"), fill=(200, 200, 210), font=f_small, anchor="mm")
            
            # Price Badge
            draw.text((cx, cy + 85), ar("السعر: 1,825 ج.م  (متوفر بجميع المقاسات)"), fill=(235, 185, 55), font=f_med, anchor="mm")

        # ═══════════════════════════════════════════════════════════
        # SCENE 4: TOTAL FUSION & BAZAAR SIGNATURE (9.5s - 14.0s)
        # ═══════════════════════════════════════════════════════════
        else:
            st = t - 9.5
            # Split View: Top is Jacket, Bottom is Jeans
            th_w, th_h = 490, 650
            
            # Top Box: Jacket
            j_mini = jacket_img.resize((th_w, th_h), Image.Resampling.LANCZOS)
            frame.paste(j_mini, (W//2 - th_w//2, 140), j_mini)
            
            # Middle Golden Separator Bar with Crown Badge
            draw.line([120, 840, W - 120, 840], fill=(235, 185, 55), width=3)
            draw.rounded_rectangle([W//2 - 130, 815, W//2 + 130, 865], radius=25, fill=(16, 14, 22), outline=(235, 185, 55), width=2)
            draw.text((W//2, 840), ar("⚡ التناسق الكامل"), fill=(235, 185, 55), font=f_tiny, anchor="mm")
            
            # Bottom Box: Jeans
            p_mini = jeans_img.resize((th_w, th_h), Image.Resampling.LANCZOS)
            frame.paste(p_mini, (W//2 - th_w//2, 890), p_mini)
            
            # Grand Finale Royal Badge (Bottom Card)
            card_w, card_h = 960, 310
            cx, cy = W//2, 1660
            draw.rounded_rectangle([cx - card_w//2, cy - card_h//2, cx + card_w//2, cy + card_h//2], radius=32, fill=(14, 12, 20), outline=(235, 185, 55), width=3)
            
            # Price Banner inside Card
            draw.text((cx, cy - 95), ar("إجمالي الطقم الكامل: 5,512 ج.م"), fill=(255, 215, 0), font=f_large, anchor="mm")
            draw.text((cx, cy - 35), ar("👑 توقيع براند بازار كاجوال وير الملكي BAZAAR VIP"), fill=(255, 255, 255), font=f_small, anchor="mm")
            draw.text((cx, cy + 20), ar("فرع عباس العقاد الرئيسي (كود 1259) • توصيل لجميع المحافظات"), fill=(190, 190, 200), font=f_tiny, anchor="mm")
            
            # CTA Button
            draw.rounded_rectangle([cx - 300, cy + 60, cx + 300, cy + 120], radius=20, fill=(235, 185, 55))
            draw.text((cx, cy + 90), ar("اطلب الطقم الآن عبر الواتساب أو الدايركت 🛍️"), fill=(10, 10, 14), font=f_small, anchor="mm")

        # Convert to raw RGB bytes and write to pipe
        raw_bytes = frame.convert("RGB").tobytes()
        proc.stdin.write(raw_bytes)
        
        if (frame_idx + 1) % 60 == 0 or frame_idx == TOTAL_FRAMES - 1:
            print(f"  Frame {frame_idx + 1}/{TOTAL_FRAMES} ({(frame_idx + 1)/TOTAL_FRAMES*100:.1f}%)")

    proc.stdin.close()
    proc.wait()
    print("✓ Video rendering complete!")
    print("✓ Output MP4 saved at:", out_mp4, "size:", os.path.getsize(out_mp4))

if __name__ == "__main__":
    main()
