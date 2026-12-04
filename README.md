# Sasa Media Services — website demo (Pentarch Communications)

Private client demo, served at:
- https://pentarchcommunications.com/sasamediademo/
- https://pentarchsystemssolutions.co.ke/sasamediademo/

Not for search engines: every page carries `noindex, nofollow` robots meta tags and the folder's `.htaccess`
sends an `X-Robots-Tag: noindex, nofollow` header. It is a plain folder (not WordPress), so it is in no sitemap.

## Build
    python3 build.py            # -> dist/sasamediademo/
The built folder is committed too, ready to upload: `dist/sasamediademo/`. Upload its contents to `public_html/sasamediademo/` on each domain.

- `src/`   delivered site code (WPCode snippets 1–3 and the five page bodies) — the original WordPress build
- `media/` the 27 photographs (Unsplash licence; ids in `media/SOURCES.txt`)
