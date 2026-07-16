# ASSET_GUIDE — Scene art for Nabil's Café

Every file the scene engine expects, its exact specs, and a ready-to-use
Gemini prompt per state. Drop finished files into `public/scene/` — **no code
changes needed**; the site auto-switches from placeholders the moment a file
exists.

## Files needed

| State | Video | Poster | You already have? |
|---|---|---|---|
| `welcome` | `public/scene/welcome.mp4` | `public/scene/welcome.jpg` | ✅ wave image (+ your 10 s loop video if it's the wave) |
| `idle` | `public/scene/idle.mp4` | `public/scene/idle.jpg` | ❌ generate |
| `listening` | `public/scene/listening.mp4` | `public/scene/listening.jpg` | ❌ generate |
| `thinking` | `public/scene/thinking.mp4` | `public/scene/thinking.jpg` | ⚠️ image exists but has a baked-in thought cloud — regenerate without text |
| `talking` | `public/scene/talking.mp4` | `public/scene/talking.jpg` | ⚠️ image exists but has a baked-in speech bubble — regenerate without text |
| `coffee_invite` | `public/scene/coffee_invite.mp4` | `public/scene/coffee_invite.jpg` | ⚠️ image exists but has a baked-in bubble — regenerate without text |
| `celebrate` | `public/scene/celebrate.mp4` | `public/scene/celebrate.jpg` | ❌ generate |
| `confused` | `public/scene/confused.mp4` | `public/scene/confused.jpg` | ❌ generate |

## Specs (every file)

- **Poster (.jpg):** 16:9, 1920×1080, quality ~80, under ~400 KB. Exact first
  frame of the matching video (export frame 0).
- **Video (.mp4):** 16:9, 1080p, H.264 (`yuv420p`, `+faststart`), 6–10 s,
  **seamless loop** (first frame == last frame), no audio track, **under
  ~3 MB**. Compress with:

  ```bash
  ffmpeg -i in.mp4 -an -vcodec libx264 -pix_fmt yuv420p -crf 28 -preset slow -movflags +faststart out.mp4
  ```

- **Same camera angle and background in all 8 states** — crossfades must read
  as one continuous scene. Generate all images in one chat session, always
  attaching the `welcome` image as the style/scene reference.
- **NO text, speech bubbles, thought clouds, or watermarks in the image.**
  Bubbles are HTML overlays; baked-in ones will clash. (Your current
  talking/thinking/coffee images have baked bubbles — regenerate them with the
  prompts below.)

## Shared style block (prepend to every prompt)

> Polished 2D anime / webtoon illustration, clean lineart, soft cel shading,
> warm brown and amber palette. Character: young man with voluminous dark
> curly hair, thick black rectangular glasses, short full beard, wearing a
> plain black crew-neck t-shirt. Setting: cozy coffee shop interior — wooden
> shelves with coffee bags and cream mugs, chalkboard menus, silver espresso
> machine, hanging green plants, warm pendant lights. Medium shot, character
> centered slightly right, waist-up, facing the viewer. Fixed camera angle
> identical across a series of images. 16:9, high detail. Absolutely no text,
> no speech bubbles, no watermark.

## Per-state prompts

For each state: generate the **image** first (attach your welcome image as
reference for consistency), then animate it with the **video** prompt
(image-to-video), asking for a seamless loop.

### welcome
- **Image:** …shared style block… He smiles warmly and raises one hand in a
  friendly wave, relaxed posture, eyes on the viewer.
- **Video:** Animate this exact image: gentle hand wave, soft blink, subtle
  breathing, hair sways slightly. Background steam rises from the espresso
  machine. Camera locked. 8 seconds, perfect seamless loop, start and end on
  the identical pose.

### idle
- **Image:** …shared style block… He holds a cream ceramic mug with both
  hands near his chest, calm content half-smile, steam rising from the mug.
- **Video:** Animate: he slowly lifts the mug, takes a small sip, lowers it,
  subtle breathing and blinking, steam drifts. Camera locked. 10 seconds,
  seamless loop.

### listening
- **Image:** …shared style block… He leans slightly forward toward the
  viewer, attentive and engaged, eyebrows gently raised, small encouraging
  smile, one hand near his chin.
- **Video:** Animate: slow attentive nod, blinking, slight head tilt, subtle
  breathing. Camera locked. 7 seconds, seamless loop.

### thinking
- **Image:** …shared style block… He looks up and to the side, stroking his
  chin with one hand, playful puzzled expression, one eyebrow raised.
- **Video:** Animate: fingers tap chin slowly, eyes glance upward then to the
  side, thoughtful blinking. Camera locked. 8 seconds, seamless loop.

### talking
- **Image:** …shared style block… Mouth open mid-sentence with a bright
  enthusiastic smile, one hand gesturing openly toward the viewer,
  palm up.
- **Video:** Animate: lively talking gestures, mouth moves as if explaining
  happily, expressive eyebrows. Camera locked. 8 seconds, seamless loop.

### coffee_invite
- **Image:** …shared style block… He raises a steaming cream mug toward the
  viewer with one hand as if offering it, other hand open in invitation,
  delighted warm smile.
- **Video:** Animate: he extends the mug slightly toward the camera, steam
  curls upward, welcoming nod and smile. Camera locked. 7 seconds, seamless
  loop.

### celebrate
- **Image:** …shared style block… Big delighted grin, one hand giving an
  enthusiastic thumbs-up near his face, eyes sparkling, tiny confetti-like
  sparkles in the air around him.
- **Video:** Animate: energetic thumbs-up bounce, joyful blink, sparkles
  shimmer and drift. Camera locked. 6 seconds, seamless loop.

### confused
- **Image:** …shared style block… Sheepish embarrassed smile, one hand
  scratching the back of his head, eyes squinted apologetically, small sweat
  drop on his temple.
- **Video:** Animate: slow head-scratch, apologetic shrug, sheepish blink.
  Camera locked. 7 seconds, seamless loop.

## Placement checklist

1. Export/rename each file to the exact names in the table.
2. Copy into `portfolio/public/scene/`.
3. Hard-refresh the site — each state should now show your art instead of the
   labeled placeholder.
4. Check the loop seam: watch each state for 20 s; no visible jump cut.
