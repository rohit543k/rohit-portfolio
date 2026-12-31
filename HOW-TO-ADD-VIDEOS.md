# How to add videos

You only ever edit one file: `js/videos.js`. Open it in any text editor (VS Code is easiest).

## Add a video in 4 steps

1. **Upload it** to Cloudinary and copy the link. It must be complete and end in `.mp4`.
2. **Open `js/videos.js`** and find the right list:

   | List | Where it shows |
   |---|---|
   | `reel` | The big showreel (one video) |
   | `shoots` | Shot by Rohit |
   | `work` | Selected edits |
   | `shorts` | Vertical videos |
   | `personal` | Personal projects |

3. **Fill in an empty line**, or copy one and paste it below:

   ```js
   { title: 'My video', url: 'https://res.cloudinary.com/.../my-video.mp4', poster: '' },
   ```

4. **Save and refresh** the page.

Keep the quotes, and keep the comma after every `}`. If the video sections go blank, one of those is missing. If a title has an apostrophe, use double quotes around it: `"Rohit's film"`.

## Optional extras

- **Cover image:** put a JPG in `images/` and write `poster: 'images/my-cover.jpg'`. YouTube and Vimeo links need one, or the slot stays black.
- **Light preview:** the page plays videos silently as you scroll. For a file over about 10 MB, export a small copy (540p, about 1 Mbps), put it in `videos/` and add `preview: 'videos/my-video-preview.mp4'`. The full video still plays when someone clicks.
- **Shape** (`work` and `personal`): `shape: 'wide'`, `'classic'` (5:4), `'square'` or `'tall'`.
- **Note** (`shoots` and `personal`): `note: 'One short line'`.
- **Photos:** `url: 'images/photo.jpg'`, or several: `url: ['images/a.jpg', 'images/b.jpg']`.

A Cloudinary video with no `preview` contacts Cloudinary before anyone presses play. If you do that, update the wording in `privacy.html` and `cookies.html`, which say nothing loads before play.

## Remove or reorder

Delete the whole `{ ... },` block to remove a video. Move blocks up or down to change the order.

## Contact details

At the bottom of the same file:

```js
contact: { email: '', phone: '', instagram: '' }
```

The Email button appears once `email` is filled in.
