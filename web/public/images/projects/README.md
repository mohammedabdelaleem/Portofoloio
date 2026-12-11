# Project screenshots

Drop real screenshots here as `<project>.webp` (16:10, about 1600x1000, under 200 KB), e.g. `wegoo.webp`.
Convert with Python/Pillow:

    python3 -c "from PIL import Image; i=Image.open('shot.png').convert('RGB'); i.thumbnail((1600,1000)); i.save('wegoo.webp','WEBP',quality=80)"

Then set the project's cover image to `/images/projects/wegoo.webp` (admin dashboard > Projects > Cover image),
or its `image` field in `web/src/data/projects.ts` for the built-in fallback data.
Cards keep the gradient monogram only while a project has no screenshot.
