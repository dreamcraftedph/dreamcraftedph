/* ============================================================
   Dream Crafted — site data
   Update business info, product rates, add-ons, and journal posts here.
   ============================================================ */

window.SITE_DATA = {
  businessName: "Dream Crafted",
  tagline: "PRINTS & GIFTS",
  location: "Batasan Hills, Quezon City",
  fulfilment: "Local pickup or rider dispatch",
  leadTime: "2–5 days for standard pieces, 1–2 weeks for bulk batches",

  // Facebook Page username used for direct m.me Messenger links
  messengerUsername: "DreamCraftedPrintsAndGifts",

  // Optional logo path (e.g. "image/branding/dc-logo.jpg"). Leave "" for "DC".
  logo: "image/branding/dc-logo.jpg",

  socials: [
    { label: "Facebook", handle: "@DreamCraftedPrintsAndGifts", url: "https://facebook.com/DreamCraftedPrintsAndGifts" },
    { label: "Instagram", handle: "@dreamcrafted.ph", url: "https://instagram.com/dreamcrafted.ph" },
    { label: "TikTok", handle: "@dreamcrafted.ph", url: "https://tiktok.com/@dreamcrafted.ph" },
    { label: "Messenger", handle: "m.me/DreamCraftedPrintsAndGifts", url: "https://m.me/DreamCraftedPrintsAndGifts" }
  ],

  // Add-ons offered inside the "Build your own bouquet" section.
  // Edit prices here only — script.js reads this list directly, so
  // the builder always matches whatever you set below.
  builderAddons: [
    { id: "fairy-lights", label: "Fairy Lights", price: 50 },
    { id: "gift-card", label: "Handwritten Note Card", price: 20 },
    { id: "butterfly-accent", label: "3D Butterfly Accent", price: 20 },
    { id: "clear-bag", label: "Clear Gift Bag", price: 25 }
  ],

  // Replace 0 prices with your actual PHP rates. A price of 0 displays
  // as ₱0.00 (free) to customers — it does NOT mean "TBD". Use `price: null`
  // (like the printing items below) for anything you want to show as
  // "Quote in chat" until you set a real rate.
  // Each product can have its own `addons` list with individual prices (null = Quote in chat).
  products: [
    {
      id: "mini-christmas-tree",
      name: "Mini Christmas Tree",
      category: "seasonal",
      comingSoon: false,
      icon: "✿",
      image: "image/products/mini-christmas-tree.jpg",
      description: "Creative bouquet arranged with crisp bills and delicatefiller accents, finish with a satin ribbon.",
      variants: [
        { label: "mini", price: 150 },
        { label: "regular size", price: 200 },
      ],
      addons: [
        { id: "fairy-lights", label: "Fairy Lights", price: 35 },
        { id: "gift-card", label: "Handwritten Note Card", price: 15 },
        { id: "butterfly-accent", label: "3D Butterfly Accent", price: 20 },
        { id: "clear-bag", label: "Clear Gift Bag", price: 25 }
      ]
    },
    {
      id: "money-bouquet",
      name: "Money Flower Bouquet",
      category: "crafts",
      comingSoon: false,
      icon: "✿",
      image: "image/products/money-bouquet.jpg",
      description: "Creative bouquet arranged with crisp bills and delicatefiller accents, finish with a satin ribbon.",
      variants: [
        { label: "Single Stem (Wrapped)", price: 100 },
        { label: "3-Stem Mini Bouquet", price: 200 },
        { label: "6-Stem Classic Bouquet", price: 350 },
        { label: "12-Stem Grand Bouquet", price: 500 }
      ],
      addons: [
        { id: "fairy-lights", label: "Fairy Lights", price: 35 },
        { id: "gift-card", label: "Handwritten Note Card", price: 15 },
        { id: "butterfly-accent", label: "3D Butterfly Accent", price: 20 },
        { id: "clear-bag", label: "Clear Gift Bag", price: 25 }
      ]
    },
    {
      id: "fuzzy-bouquet",
      name: "Fuzzy Wire Flower Bouquet",
      category: "crafts",
      comingSoon: false,
      icon: "✿",
      image: "image/products/fuzzy-bouquet.jpg",
      description: "Hand-twisted fuzzy wire flowers wrapped in kraft or matte paper with ribbon.",
      variants: [
        { label: "Single Stem (Wrapped)", price: 100 },
        { label: "3-Stem Mini Bouquet", price: 200 },
        { label: "6-Stem Classic Bouquet", price: 350 },
        { label: "12-Stem Grand Bouquet", price: 500 }
      ],
      addons: [
        { id: "fairy-lights", label: "Fairy Lights", price: 35 },
        { id: "gift-card", label: "Handwritten Note Card", price: 15 },
        { id: "butterfly-accent", label: "3D Butterfly Accent", price: 20 },
        { id: "clear-bag", label: "Clear Gift Bag", price: 25 }
      ]
    },
    {
      id: "grad-garland",
      name: "Graduation Garland & Ribbons",
      category: "crafts",
      comingSoon: false,
      icon: "❖",
      image: "image/products/grad-garland.jpg",
      description: "Ribbon leis and garlands accented with handmade fuzzy wire blooms.",
      // TODO: set your real rates — these are placeholders and currently show as ₱0.00 (free).
      variants: [
        { label: "Standard Ribbon Lei", price: 50 },
        { label: "Braided Lei + Name Tag", price: 75 },
        { label: "Bulk Class Pack (10 pcs)", price: 200 }
      ],
      addons: [
        { id: "custom-name-tag", label: "Custom Printed Name Tag", price: 25 },
        { id: "extra-bloom", label: "Extra Fuzzy Wire Flower", price: 30 },
        { id: "metallic-trim", label: "Metallic Gold/Silver Trim", price: 20 }
      ]
    },
    {
      id: "hair-accessories",
      name: "Fuzzy Wire Headbands",
      category: "crafts",
      comingSoon: false,
      icon: "❀",
      image: "image/products/hair-accessories-headbands.jpg",
      description: "Lightweight headbands made in color combinations you pick.",
      // TODO: set your real rates — these are placeholders and currently show as ₱0.00 (free).
      variants: [
        { label: "Floral Headband", price: 50 },
        { label: "Giveaway Set (5 pcs)", price: 200 }
      ],
      addons: [
        { id: "pearl-center", label: "Pearl Bead Centers", price: 15 },
        { id: "backing-card", label: "Custom Backing Card", price: 10 },
        { id: "organza-pouch", label: "Organza Gift Pouch", price: 15 }
      ]
    },
    {
      id: "hair-accessories",
      name: "Fuzzy Wire Clips",
      category: "crafts",
      comingSoon: false,
      icon: "❀",
      image: "image/products/hair-accessories-clips.jpg",
      description: "Lightweight hair clips made in color combinations you pick.",
      // TODO: set your real rates — these are placeholders and currently show as ₱0.00 (free).
      variants: [
        { label: "Pair of Flower Clips", price: 35 },
        { label: "Giveaway Set (5 pcs)", price: 150 }
      ],
      addons: [
        { id: "pearl-center", label: "Pearl Bead Centers", price: 15 },
        { id: "backing-card", label: "Custom Backing Card", price: 10 },
        { id: "organza-pouch", label: "Organza Gift Pouch", price: 15 }
      ]
    },
    {
      id: "sublimation-shirt",
      name: "Custom Sublimation Printed T-Shirt",
      category: "printing",
      comingSoon: true,
      icon: "✦",
      image: "image/products/sublimation-shirt.jpg",
      description: "Custom shirt printing — coming soon.",
      variants: [
        { label: "Pocket / Chest Logo", price: null },
        { label: "Front or Back Print", price: null },
        { label: "Team / Event Pack", price: null }
      ],
      addons: [
        { id: "sleeve-print", label: "Sleeve Name / Number Print", price: null },
        { id: "oversize-tee", label: "Upgrade to Heavyweight Tee", price: null }
      ]
    },
    {
      id: "tote-bag",
      name: "Custom Canvas Tote Bag",
      category: "printing",
      comingSoon: true,
      icon: "✦",
      image: "image/products/tote-bag.jpg",
      description: "Custom tote bags for gifts and events — coming soon.",
      variants: [
        { label: "Flat Tote", price: null },
        { label: "Zippered Tote", price: null },
        { label: "Event Pack (10 pcs)", price: null }
      ],
      addons: [
        { id: "inner-pocket", label: "Inner Pocket Add-on", price: null },
        { id: "back-print", label: "Second-Side Print", price: null }
      ]
    }
  ],

  // Put newest journal posts at the top.
  activities: [
    {
      id: "act-1",
      category: "bazaar",
      date: "2026-11-20",
      location: "School Booth Fair",
      image: "image/article/booth-fair-day1.jpeg",
      imageAlt: "Our Dream Crafted booth setup on Day 1 of the school booth fair",
      title: "First School Booth Fair: Tight Prep, No Tent on Day 1, and Still Smiling",
      caption: "Starting our first booth fair with rushed prep and no tent on Day 1, then wrapping up Day 2 glad we showed up.",
      story: "Joining our first school booth fair felt real the moment we started packing. With the clock ticking down and our preparation time running razor-thin, medyo nakaka-pressure na talaga before the event even kicked off. Nothing quite prepares you for the behind-the-scenes hustle of pulling a debut setup together on a tight schedule. When Day 1 finally arrived, we were met with an unexpected plot twist: there was no tent waiting for us at our assigned spot. Setting up on the fly under the midday heat was messy, chaotic, and definitely tested our patience. Pero imbes na ma-stress, we decided to roll with it. Once the crowd started moving and curious visitors began stopping by, the initial panic quickly turned into genuine excitement. Keeping our smiles on and adjusting on the spot made all the difference, and we ended that first day feeling genuinely proud of the grit we showed. By the time Day 2 rolled around, the fast-paced rush felt like second nature. We knew the flow, we had our rhythm down, and the nerves of being first-timers had faded into pure enjoyment. Looking back at how we started without a roof over our heads, wrapping up the two-day run felt like a major win. Sobrang fulfilling to be part of the school celebration, proving that a little flexibility and a good mood can carry you through just about anything.",
      notes: [
        "Very tight prep leading up to our first booth fair",
        "No tent on Day 1, but we adjusted and kept a good mood",
        "Wrapped up Day 2 grateful to be part of the school event"
      ]
    }
  ]
};