export const FACILITIES = [
  { label: 'Klimatyzacja', icon: '❄️'  },
  { label: 'Ogrzewanie', icon: '🔥'  },
  { label: 'Telewizor',  icon: '📺'  },
  { label: 'WiFi', icon: '📶'  },
  { label: 'Lodówka', icon: '🧊'  },
  { label: 'Mikrofalówka', icon: '♨️'  },
  { label: 'Aneks kuchenny', icon: '🍳'  },
  { label: 'Prysznic', icon: '🚿'  },
  { label: 'Toaleta', icon: '🚽'  },
  { label: 'GPS', icon: '🗺️'  },
  { label: 'Markiza', icon: '⛺'  },
  { label: 'Bagażnik rowerowy', icon: '🚲'  },
  { label: 'Panele słoneczne', icon: '☀️'  },
  { label: 'Przyjazny zwierzętom', icon: '🐾'  },
];

export const FACILITY_ICON = Object.fromEntries(FACILITIES.map(a => [a.label, a.icon]));
