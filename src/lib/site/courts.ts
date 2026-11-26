// Real courts shown on the home page, chosen by Avi (2026-11-26): a mix from
// around the country, not only New York. Every value is the court's own: the
// photo is the one the app shows for it, and the details are the same three
// the app's court list shows (baskets, setting, access), from its live record.
// Nothing here is live data.

export type SiteCourt = {
  id: string;
  slug: string;
  name: string;
  area: string;
  photo: string;
  width: number;
  height: number;
  focus: string; // object-position that keeps the hoop in frame when cropped
  alt: string;
  details: readonly string[]; // shown joined with a middle dot, as the app does
};

export const HOME_COURTS: readonly SiteCourt[] = [
  {
    "id": "kJ556SNkonJmInQx8lXv",
    "slug": "kJ556SNkonJmInQx8lXv",
    "name": "Tom Lee Park",
    "area": "Memphis, TN",
    "photo": "/site/courts/tom-lee-park.jpg",
    "width": 600,
    "height": 400,
    "focus": "50% 60%",
    "alt": "The court at Tom Lee Park",
    "details": [
      "4 baskets",
      "Outdoor",
      "Public"
    ]
  },
  {
    "id": "12eWT2ZO1ObVRz7HUl6r",
    "slug": "brooklyn-bridge-park-pier-2",
    "name": "Brooklyn Bridge Park Pier 2",
    "area": "Brooklyn, NY",
    "photo": "/site/courts/brooklyn-bridge-park-pier-2.jpg",
    "width": 1200,
    "height": 860,
    "focus": "50% 60%",
    "alt": "The court at Brooklyn Bridge Park Pier 2",
    "details": [
      "10 baskets",
      "Outdoor",
      "Public"
    ]
  },
  {
    "id": "vwI98EYK1cer0SqatTaH",
    "slug": "vwI98EYK1cer0SqatTaH",
    "name": "Holly Park",
    "area": "San Francisco, CA",
    "photo": "/site/courts/holly-park.jpg",
    "width": 600,
    "height": 450,
    "focus": "60% 50%",
    "alt": "The court at Holly Park",
    "details": [
      "2 baskets",
      "Outdoor",
      "Public"
    ]
  },
  {
    "id": "0C329KE4pfWY37I6jMqY",
    "slug": "0C329KE4pfWY37I6jMqY",
    "name": "Zimmerman Playground",
    "area": "The Bronx, NY",
    "photo": "/site/courts/zimmerman-playground.jpg",
    "width": 600,
    "height": 400,
    "focus": "50% 60%",
    "alt": "The court at Zimmerman Playground",
    "details": [
      "4 baskets",
      "Outdoor",
      "Public"
    ]
  },
  {
    "id": "8qpLLXYqUMtmgLLuTWnD",
    "slug": "8qpLLXYqUMtmgLLuTWnD",
    "name": "Chickasaw Heritage Park",
    "area": "Memphis, TN",
    "photo": "/site/courts/chickasaw-heritage-park.jpg",
    "width": 600,
    "height": 400,
    "focus": "50% 50%",
    "alt": "The court at Chickasaw Heritage Park",
    "details": [
      "1 basket",
      "Outdoor",
      "Public"
    ]
  },
  {
    "id": "NqGFCMXiKDQ5EAraFT3J",
    "slug": "ocean-road-park",
    "name": "Ocean Road Park",
    "area": "Spring Lake, NJ",
    "photo": "/site/courts/ocean-road-park.jpg",
    "width": 1200,
    "height": 900,
    "focus": "50% 60%",
    "alt": "The court at Ocean Road Park",
    "details": [
      "4 baskets",
      "Outdoor",
      "Public"
    ]
  },
  {
    "id": "FPqh3RTSBjLWH7QMJGby",
    "slug": "al-smith-recreation-center",
    "name": "Al Smith Recreation Center",
    "area": "Manhattan, NY",
    "photo": "/site/courts/al-smith-recreation-center.jpg",
    "width": 1140,
    "height": 760,
    "focus": "50% 60%",
    "alt": "The court at Al Smith Recreation Center",
    "details": [
      "6 baskets",
      "Indoor",
      "Membership"
    ]
  },
  {
    "id": "x8MpGdNsV0ekdU0C7xSi",
    "slug": "x8MpGdNsV0ekdU0C7xSi",
    "name": "Blanton Park",
    "area": "Titusville, FL",
    "photo": "/site/courts/blanton-park.jpg",
    "width": 600,
    "height": 450,
    "focus": "50% 65%",
    "alt": "The court at Blanton Park",
    "details": [
      "2 baskets",
      "Outdoor",
      "Public"
    ]
  },
  {
    "id": "aM9wiBmmyDio8ARoOQUA",
    "slug": "102nd-st-court-riverside-park",
    "name": "102nd St. Court Riverside Park",
    "area": "Manhattan, NY",
    "photo": "/site/courts/102nd-st-court-riverside-park.jpg",
    "width": 1200,
    "height": 800,
    "focus": "50% 60%",
    "alt": "The court at 102nd St. Court Riverside Park",
    "details": [
      "4 baskets",
      "Outdoor",
      "Public"
    ]
  },
  {
    "id": "h5giuS5cLkX1ywTIZiZV",
    "slug": "h5giuS5cLkX1ywTIZiZV",
    "name": "Chouteau Park",
    "area": "Saint Louis, MO",
    "photo": "/site/courts/chouteau-park.jpg",
    "width": 600,
    "height": 363,
    "focus": "50% 45%",
    "alt": "The court at Chouteau Park",
    "details": [
      "4 baskets",
      "Outdoor",
      "Public"
    ]
  },
  {
    "id": "MAd0LY2PMviZXNEYm9BA",
    "slug": "MAd0LY2PMviZXNEYm9BA",
    "name": "LA Fitness Kendall West",
    "area": "Miami, FL",
    "photo": "/site/courts/la-fitness-kendall-west.jpg",
    "width": 600,
    "height": 800,
    "focus": "50% 55%",
    "alt": "The court at LA Fitness Kendall West",
    "details": [
      "2 baskets",
      "Indoor",
      "Membership"
    ]
  },
  {
    "id": "UGj474FCYS0Q3962elfw",
    "slug": "175th-and-amsterdam-courts",
    "name": "175th and Amsterdam Courts",
    "area": "Manhattan, NY",
    "photo": "/site/courts/175th-and-amsterdam-courts.jpg",
    "width": 1200,
    "height": 519,
    "focus": "47% 100%",
    "alt": "The court at 175th and Amsterdam Courts",
    "details": [
      "5 baskets",
      "Outdoor",
      "Public"
    ]
  },
  {
    "id": "IwqnZGdu8xylCUPRGR9k",
    "slug": "IwqnZGdu8xylCUPRGR9k",
    "name": "Orchard Park",
    "area": "Bend, OR",
    "photo": "/site/courts/orchard-park.jpg",
    "width": 600,
    "height": 450,
    "focus": "60% 60%",
    "alt": "The court at Orchard Park",
    "details": [
      "1 basket",
      "Outdoor",
      "Public"
    ]
  }
];
