/* ROHIT'S CONTENT: this is the only file to edit. Full steps: HOW-TO-ADD-VIDEOS.md

   title    the name of the piece
   url      Cloudinary or other link ending in .mp4, a YouTube or Vimeo link,
            or a file in this project such as "videos/film.mp4".
            Photos also work: "images/photo.jpg", or several: ["images/a.jpg", "images/b.jpg"].
            Any other link (Instagram, a website) opens in a new tab.
   poster   cover image, e.g. "images/film-cover.jpg". YouTube and Vimeo need one.
   preview  optional small copy that plays silently on the page, e.g. "videos/film-preview.mp4".
            Without it the page plays the full video, which is slow if the file is big.
   shape    'wide' (16:9), 'classic' (5:4), 'square' or 'tall'. For work and personal only.
   note     one short line (optional). For shoots and personal only.

   While url is empty the slot shows a placeholder. Keep the quotes and the comma after each line. */
window.ROHIT_VIDEOS = {
  reel: { title: 'Showreel', url: '', poster: '' },

  // Things Rohit filmed
  shoots: [
    { title: 'Shoot title', note: '', url: '', poster: '' },
    { title: 'Shoot title', note: '', url: '', poster: '' },
    { title: 'Shoot title', note: '', url: '', poster: '' },
    { title: 'Shoot title', note: '', url: '', poster: '' }
  ],

  // Things Rohit edited
  work: [
    {
      title: 'The Mala Experience',
      url: 'https://res.cloudinary.com/pahadichayakar/video/upload/v1798704136/mala-7-sept_zldifw.mp4',
      poster: 'images/mala-cover.jpg',
      preview: 'videos/mala-preview.mp4',
      shape: 'wide'
    },
    {
      title: 'The Unbothered, Creet Coffee Bar',
      url: 'https://res.cloudinary.com/pahadichayakar/video/upload/v1798703415/creet-14-nov-harsh_2_u8pukc.mp4',
      poster: 'images/unbothered-cover.jpg',
      preview: 'videos/unbothered-preview.mp4',
      shape: 'classic'
    },
    {
      title: 'Creet Coffee Bar',
      url: 'https://res.cloudinary.com/pahadichayakar/video/upload/v1798703540/creet-28-sept-1_exw9ro.mp4',
      poster: 'images/creet-cover.jpg',
      preview: 'videos/creet-preview.mp4',
      shape: 'wide'
    },
    { title: 'Project title', url: '', poster: '' }
  ],

  // Vertical videos
  shorts: [
    { title: 'Short title', url: '', poster: '' },
    { title: 'Short title', url: '', poster: '' },
    { title: 'Short title', url: '', poster: '' },
    { title: 'Short title', url: '', poster: '' },
    { title: 'Short title', url: '', poster: '' },
    { title: 'Short title', url: '', poster: '' },
    { title: 'Short title', url: '', poster: '' }
  ],

  // Rohit's own projects: films, photos, experiments, links. shape: 'wide', 'tall' or 'square'
  personal: [
    { title: 'Personal project', note: '', shape: 'wide', url: '', poster: '' },
    { title: 'Personal project', note: '', shape: 'tall', url: '', poster: '' },
    { title: 'Personal project', note: '', shape: 'square', url: '', poster: '' },
    { title: 'Personal project', note: '', shape: 'wide', url: '', poster: '' },
    { title: 'Personal project', note: '', shape: 'tall', url: '', poster: '' }
  ],

  // Shown in Contact once filled in. instagram: the handle without the @
  contact: { email: '', phone: '', instagram: '' }
};
