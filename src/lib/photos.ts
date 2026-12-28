export const photos = {
  roomRear: {
    src: "/images/room-rear.jpg",
    width: 1400,
    height: 1049,
    alt: "Rear of the No, Good Cinema room: ceiling-mounted Valerion projector, Atmos ceiling speakers, wood skyline diffusers, leather recliners, and Ash's cat on the windowsill.",
    caption: "Rear of the 9.2.6 room: ceiling Valerion, Atmos heights, wood skyline diffusers, and the cat on the sill.",
  },
  roomFront: {
    src: "/images/room-front.jpg",
    width: 1400,
    height: 1050,
    alt: "Front of the No, Good Cinema room looking toward the wide cinemascope screen, towers, and leather seating.",
    caption: "Front row view toward the 158-inch 2.35:1 scope screen.",
  },
  roomDiffusers: {
    src: "/images/room-diffusers.jpg",
    width: 1400,
    height: 1050,
    alt: "Side of the cinema room showing wood skyline diffusers, absorption panels, tower speakers, leather seating, and purple LED riser steps.",
    caption: "Wood skyline diffusers, absorbers, towers, and the purple LED riser.",
  },
  atScreenLcr: {
    src: "/images/at-screen-lcr.jpg",
    width: 1400,
    height: 1050,
    alt: "Backlit acoustically transparent screen revealing three matching LCR towers, AVR and amp cooling racks, and a subwoofer behind the screen.",
    caption: "Backlit AT screen with the three matching LCR towers, racks, and sub behind it.",
  },
  valerionMax: {
    src: "/images/valerion-max.jpg",
    width: 1400,
    height: 1050,
    alt: "Valerion VisionMaster Max projector unboxed on the dining table, with Ash's cat sitting on the Valerion box.",
    caption: "Valerion VisionMaster Max unboxed, with the cat claiming the shipping box.",
  },
  cinemaPc: {
    src: "/images/cinema-pc.jpg",
    width: 1400,
    height: 1050,
    alt: "Gaming and editing PC with orange RGB glow inside the dark No, Good Cinema room.",
    caption: "The cinema-room PC used for gaming, editing, and late-night sessions.",
  },
  anthemMrx1140: {
    src: "/images/anthem-mrx-1140.jpg",
    width: 1400,
    height: 631,
    alt: "Anthem MRX 1140 AVR on Ash's DIY IKEA isolation plinth: an IKEA butcher's block sitting on a cut-down IKEA Lack table whose legs were 45-degree bevel-cut and joined into a recessed square so it sits like a floating plinth.",
    caption:
      "Anthem MRX 1140 on Ash's DIY IKEA hack: a butcher's block on a cut-down Lack table, legs 45° bevel-cut and joined into a recessed square so it sits like a floating plinth.",
  },
  ogHero: {
    src: "/og-image.jpg",
    width: 1280,
    height: 720,
    alt: "No, Good Cinema 9.2.6 dark home theatre with leather recliners, wood skyline diffusers, and the scope screen.",
    caption: "The real 9.2.6 dark cinema room in regional Australia.",
  },
} as const;

export const roomPhotoGrid = [
  { ...photos.valerionMax, href: "/gear", kicker: "Projector", title: "Valerion VisionMaster Max" },
  { ...photos.anthemMrx1140, href: "/gear", kicker: "AV receiver", title: "Anthem MRX 1140" },
  { ...photos.atScreenLcr, href: "/gear", kicker: "Behind the screen", title: "AT screen & matching LCRs" },
  { ...photos.roomDiffusers, href: "/tools", kicker: "Acoustics", title: "Diffusers, absorbers & riser" },
  { ...photos.roomRear, href: "/blog", kicker: "Reference room", title: "Rear cinema view" },
  { ...photos.cinemaPc, href: "/tools", kicker: "Cinema PC", title: "Gaming & editing rig" },
] as const;

export const featuredGearPhotos = [
  {
    ...photos.valerionMax,
    role: "Projector",
    name: "Valerion VisionMaster Max",
    detail: "Real-room projector testing on the large scope screen, including throw, contrast, HDR, and fan noise from the seats.",
    href: "/blog/valerion-visionmaster-max",
    wide: false,
  },
  {
    ...photos.atScreenLcr,
    role: "Screen & LCR",
    name: "Behind the acoustically transparent screen",
    detail: "The backlit AT screen pulled aside to show the three matching LCR towers, AVR/amp cooling racks, and subwoofer.",
    wide: false,
  },
  {
    ...photos.anthemMrx1140,
    role: "AV receiver",
    name: "Anthem MRX 1140",
    detail:
      "Hub of the 9.2.6 Atmos room, sitting on Ash's DIY IKEA isolation plinth: a butcher's block on a cut-down Lack table whose legs were 45° bevel-cut and joined into a recessed square.",
    wide: true,
  },
  {
    ...photos.roomDiffusers,
    role: "Acoustic treatment",
    name: "Wood skyline diffusers & absorbers",
    detail: "Handmade wooden skyline diffusers and absorber panels, with the purple LED riser lighting the side aisle.",
    wide: false,
  },
  {
    ...photos.cinemaPc,
    role: "Cinema PC",
    name: "Gaming and editing PC",
    detail: "The dark-room PC setup used for gaming, editing, and checking how the system behaves outside movie night.",
    wide: false,
  },
] as const;

export const referenceRoomPhotos: Record<string, (typeof photos)[keyof typeof photos]> = {
  "Anthem MRX 1140": photos.anthemMrx1140,
  "Valerion VisionMaster Max": photos.valerionMax,
  'Elite Screens 158" 2.35:1 AT scope screen': photos.atScreenLcr,
  "DIY QRDude diffusers & absorbers": photos.roomDiffusers,
};

export const defaultBlogPhoto = photos.roomFront;

export const toolkitUrl = "https://cinema-toolkit.apps.grok.bot";
