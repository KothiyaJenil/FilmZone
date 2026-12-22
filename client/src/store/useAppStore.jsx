import { create } from "zustand";

const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem("fz_theme");
    return saved === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
};

const FAMOUS_CITIES = [
  { name: "Mumbai", famous: "Gateway of India & Bollywood" },
  { name: "Delhi NCR", famous: "India Gate & Red Fort" },
  { name: "Bengaluru", famous: "Lalbagh & Tech Capital" },
  { name: "Hyderabad", famous: "Charminar & Hyderabadi Biryani" },
  { name: "Chennai", famous: "Marina Beach & Filter Coffee" },
  { name: "Kolkata", famous: "Victoria Memorial & Howrah Bridge" },
  { name: "Pune", famous: "Shaniwar Wada & Cultural Hub" },
  { name: "Ahmedabad", famous: "Sabarmati Ashram & Heritage City" },
  { name: "Jaipur", famous: "Hawa Mahal & Pink City" },
  { name: "Kochi", famous: "Fort Kochi & Backwaters" },
  { name: "Surat", famous: "Diamond City & Textile Hub" },
  { name: "Lucknow", famous: "Bara Imambara & Nawabi Cuisine" },
];

const ALL_CITIES = [
  "Mumbai", "Delhi NCR", "Bengaluru", "Hyderabad", "Chennai", "Kolkata",
  "Pune", "Ahmedabad", "Jaipur", "Kochi", "Surat", "Lucknow", "Agra",
  "Amritsar", "Aurangabad", "Bhopal", "Bhubaneswar", "Chandigarh",
  "Coimbatore", "Dehradun", "Goa", "Guwahati", "Indore", "Jodhpur",
  "Kanpur", "Ludhiana", "Madurai", "Mangaluru", "Mysuru", "Nagpur",
  "Nashik", "Noida", "Patna", "Raipur", "Rajkot", "Ranchi", "Udaipur",
  "Vadodara", "Varanasi", "Vijayawada", "Visakhapatnam",
];

export const useAppStore = create((set, get) => ({
  theme: getInitialTheme(),
  selectedCity: "Mumbai",
  famousCities: FAMOUS_CITIES,
  cities: ALL_CITIES,

  user: {
    loggedIn: false,
    name: "Alex Mercer",
    email: "alex@cinebook.in",
  },

  notifications: [
    { id: "n1", title: "Booking Confirmed", read: false },
  ],

  // Populated by movies/theatres data or API via axios
  movies: [],
  theatres: [],

  toggleTheme: () => {
    const next = get().theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("fz_theme", next);
    } catch {
      // ignore storage errors
    }
    set({ theme: next });
  },

  initTheme: () => {
    document.documentElement.dataset.theme = get().theme;
  },

  setCity: (city) => set({ selectedCity: city }),

  setUser: (user) => set({ user }),

  logout: () =>
    set((state) => ({
      user: { ...state.user, loggedIn: false },
    })),
}));
