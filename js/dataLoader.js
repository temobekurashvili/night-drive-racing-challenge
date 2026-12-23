// მონაცემების ასინქრონული ჩატვირთვა JSON ფაილიდან
const FALLBACK_DATA = {
  "cars": [
    {
      "id": "subaru-wrx",
      "name": "Subaru Impreza WRX STI",
      "year": 2006,
      "class": "JDM",
      "drive": "AWD",
      "topSpeed": 255,
      "handling": 92,
      "acceleration": 84,
      "color": "#2563eb",
      "accent": "#f59e0b",
      "description": "სტაბილური მართვა სველ ასფალტზე და სწრაფი რეაქცია ზოლების შეცვლისას."
    },
    {
      "id": "nissan-r34",
      "name": "Nissan Skyline GT-R R34",
      "year": 2001,
      "class": "JDM",
      "drive": "AWD",
      "topSpeed": 280,
      "handling": 90,
      "acceleration": 91,
      "color": "#38bdf8",
      "accent": "#e2e8f0",
      "description": "დაბალანსებული სიჩქარე და მაღალი სტაბილურობა ღამის მაგისტრალზე."
    },
    {
      "id": "bmw-m3-e46",
      "name": "BMW M3 E46",
      "year": 2004,
      "class": "Sport",
      "drive": "RWD",
      "topSpeed": 270,
      "handling": 87,
      "acceleration": 85,
      "color": "#94a3b8",
      "accent": "#e11d48",
      "description": "კლასიკური უკანა ამძრავის დინამიკა და ზუსტი მანევრირება."
    },
    {
      "id": "dodge-challenger",
      "name": "Dodge Challenger SRT",
      "year": 2019,
      "class": "Muscle",
      "drive": "RWD",
      "topSpeed": 295,
      "handling": 74,
      "acceleration": 93,
      "color": "#dc2626",
      "accent": "#111827",
      "description": "დიდი სიმძლავრე სწორ მონაკვეთებზე, თუმცა მოითხოვს ყურადღებას მანევრებში."
    },
    {
      "id": "porsche-911",
      "name": "Porsche 911 Turbo (997)",
      "year": 2009,
      "class": "Sport",
      "drive": "AWD",
      "topSpeed": 310,
      "handling": 94,
      "acceleration": 95,
      "color": "#eab308",
      "accent": "#18181b",
      "description": "მაღალი აჩქარება და გამორჩეული კონტროლი მაღალ სიჩქარეზე."
    },
    {
      "id": "ferrari-f40",
      "name": "Ferrari F40 Competizione",
      "year": 1990,
      "class": "Hyper",
      "drive": "RWD",
      "topSpeed": 324,
      "handling": 85,
      "acceleration": 97,
      "color": "#b91c1c",
      "accent": "#fde047",
      "description": "მაქსიმალური სიჩქარის პოტენციალი გამოცდილი პილოტებისთვის."
    }
  ],
  "difficulties": [
    {
      "id": "easy",
      "label": "მარტივი",
      "baseSpeed": 260,
      "maxSpeed": 430,
      "spawnInterval": 1250,
      "scoreMultiplier": 1.0,
      "lives": 3,
      "description": "ზომიერი ტრაფიკი და 3 გამძლეობის დონე."
    },
    {
      "id": "medium",
      "label": "საშუალო",
      "baseSpeed": 340,
      "maxSpeed": 560,
      "spawnInterval": 920,
      "scoreMultiplier": 1.5,
      "lives": 3,
      "description": "სწრაფი ნაკადი, ხშირი დაბრკოლებები და 1.5x ქულები."
    },
    {
      "id": "hard",
      "label": "რთული",
      "baseSpeed": 430,
      "maxSpeed": 700,
      "spawnInterval": 680,
      "scoreMultiplier": 2.2,
      "lives": 2,
      "description": "მაქსიმალური სიჩქარე, მჭიდრო ტრაფიკი და 2.2x ქულების ბონუსი."
    }
  ],
  "obstacles": [
    {
      "id": "traffic_sedan",
      "label": "ქალაქის სედანი",
      "width": 44,
      "height": 84,
      "speedFactor": 0.55,
      "points": 25,
      "damage": 1,
      "isBonus": false,
      "color": "#475569"
    },
    {
      "id": "traffic_coupe",
      "label": "სპორტული კუპე",
      "width": 44,
      "height": 82,
      "speedFactor": 0.68,
      "points": 30,
      "damage": 1,
      "isBonus": false,
      "color": "#64748b"
    },
    {
      "id": "traffic_truck",
      "label": "სატვირთო მანქანა",
      "width": 52,
      "height": 132,
      "speedFactor": 0.42,
      "points": 40,
      "damage": 1,
      "isBonus": false,
      "color": "#334155"
    },
    {
      "id": "road_barrier",
      "label": "საგზაო ბარიერი",
      "width": 66,
      "height": 26,
      "speedFactor": 1.0,
      "points": 20,
      "damage": 1,
      "isBonus": false,
      "color": "#ea580c"
    },
    {
      "id": "traffic_cone",
      "label": "საგზაო კონუსი",
      "width": 28,
      "height": 28,
      "speedFactor": 1.0,
      "points": 15,
      "damage": 1,
      "isBonus": false,
      "color": "#f97316"
    },
    {
      "id": "bonus_nitro",
      "label": "ნიტრო ბალონი",
      "width": 30,
      "height": 30,
      "speedFactor": 0.92,
      "points": 60,
      "damage": 0,
      "isBonus": true,
      "color": "#10b981"
    }
  ],
  "leaderboard": [
    {
      "id": "seed-1",
      "playerName": "Giorgi_K",
      "carName": "Porsche 911 Turbo (997)",
      "difficulty": "hard",
      "score": 4820,
      "duration": 94,
      "dodged": 78,
      "date": "2026-12-18"
    },
    {
      "id": "seed-2",
      "playerName": "Luka_99",
      "carName": "Nissan Skyline GT-R R34",
      "difficulty": "hard",
      "score": 4190,
      "duration": 83,
      "dodged": 66,
      "date": "2026-12-19"
    },
    {
      "id": "seed-3",
      "playerName": "Davit_GT",
      "carName": "Ferrari F40 Competizione",
      "difficulty": "medium",
      "score": 3540,
      "duration": 89,
      "dodged": 62,
      "date": "2026-12-19"
    },
    {
      "id": "seed-4",
      "playerName": "Sandro_R",
      "carName": "Subaru Impreza WRX STI",
      "difficulty": "medium",
      "score": 2980,
      "duration": 76,
      "dodged": 53,
      "date": "2026-12-20"
    },
    {
      "id": "seed-5",
      "playerName": "Mariam_V",
      "carName": "BMW M3 E46",
      "difficulty": "medium",
      "score": 2650,
      "duration": 70,
      "dodged": 47,
      "date": "2026-12-20"
    },
    {
      "id": "seed-6",
      "playerName": "Nika_Tbilisi",
      "carName": "Dodge Challenger SRT",
      "difficulty": "easy",
      "score": 2110,
      "duration": 82,
      "dodged": 45,
      "date": "2026-12-21"
    },
    {
      "id": "seed-7",
      "playerName": "Irakli_M",
      "carName": "Subaru Impreza WRX STI",
      "difficulty": "easy",
      "score": 1740,
      "duration": 68,
      "dodged": 37,
      "date": "2026-12-21"
    },
    {
      "id": "seed-8",
      "playerName": "Nini_Z",
      "carName": "BMW M3 E46",
      "difficulty": "easy",
      "score": 1490,
      "duration": 59,
      "dodged": 31,
      "date": "2026-12-22"
    }
  ]
};

function getFallbackDataAsync() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(JSON.parse(JSON.stringify(FALLBACK_DATA)));
    }, 80);
  });
}

async function loadGameData(url = './data/gameData.json') {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP შეცდომა: ${response.status}`);
    }

    const data = await response.json();
    if (!data || !Array.isArray(data.cars) || !Array.isArray(data.obstacles)) {
      throw new Error('მონაცემების ფორმატი არასწორია');
    }

    return { data, source: 'json' };
  } catch (error) {
    console.warn('JSON ფაილის ჩატვირთვა ვერ მოხერხდა, გამოიყენება ლოკალური ასლი:', error.message);
    const fallback = await getFallbackDataAsync();
    return { data: fallback, source: 'fallback' };
  }
}
