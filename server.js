import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { 
  users, 
  hashPassword, 
  verifyPassword, 
  generateToken, 
  authenticateToken, 
  requireAdmin 
} from './auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Visitor tracking
let visitorStats = {
  totalVisits: 0,
  uniqueVisitors: new Set(),
  dailyVisits: {},
  pageViews: {},
  lastReset: new Date().toDateString()
};

app.use(cors());
app.use(express.json());

// Visitor tracking middleware
app.use((req, res, next) => {
  // Skip API calls for visitor tracking
  if (req.path.startsWith('/api/')) {
    return next();
  }
  
  const today = new Date().toDateString();
  const visitorIP = req.ip || req.connection.remoteAddress || 'unknown';
  
  // Reset daily stats if it's a new day
  if (visitorStats.lastReset !== today) {
    visitorStats.dailyVisits = {};
    visitorStats.lastReset = today;
  }
  
  // Track total visits
  visitorStats.totalVisits++;
  
  // Track unique visitors
  visitorStats.uniqueVisitors.add(visitorIP);
  
  // Track daily visits
  visitorStats.dailyVisits[today] = (visitorStats.dailyVisits[today] || 0) + 1;
  
  // Track page views
  const page = req.path === '/' ? 'home' : req.path.slice(1);
  visitorStats.pageViews[page] = (visitorStats.pageViews[page] || 0) + 1;
  
  next();
});

// Serve static files from the dist directory (built React app)
app.use(express.static(join(__dirname, 'dist')));

// Serve the main HTML file at root
app.get('/', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'));
});

// Sample movie data
const movies = [
  {
    id: 1,
    title: "The Shawshank Redemption",
    genre: ["Drama", "Crime"],
    rating: 9.3,
    language: "English",
    year: 1994,
    director: "Frank Darabont",
    description: "Two imprisoned men bond over years, finding solace and eventual redemption through acts of common decency.",
    poster: "https://m.media-amazon.com/images/M/MV5BNDE4OTMxMTctNmRhYy00NWE2LTg3YzItYTk3M2UwOTU5Njg4XkEyXkFqcGdeQXVyNjU0OTQ0OTY@._V1_SX300.jpg",
    duration: "142 min",
    platforms: ["netflix", "prime", "apple"]
  },
  {
    id: 2,
    title: "The Godfather",
    genre: ["Crime", "Drama"],
    rating: 9.2,
    language: "English",
    year: 1972,
    director: "Francis Ford Coppola",
    description: "The aging patriarch of an organized crime dynasty transfers control to his reluctant son.",
    poster: "https://m.media-amazon.com/images/M/MV5BM2MyNjYxNmUtYTAwNi00MTYxLWJmNWYtYzZlODY3ZTk3OTFlXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg",
    duration: "175 min",
    platforms: ["prime", "apple", "hbo"]
  },
  {
    id: 3,
    title: "The Dark Knight",
    genre: ["Action", "Crime", "Drama"],
    rating: 9.0,
    language: "English",
    year: 2008,
    director: "Christopher Nolan",
    description: "When the menace known as the Joker wreaks havoc on Gotham, Batman must accept one of the greatest psychological tests.",
    poster: "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg",
    duration: "152 min",
    platforms: ["netflix", "prime", "hbo"]
  },
  {
    id: 4,
    title: "Pulp Fiction",
    genre: ["Crime", "Drama"],
    rating: 8.9,
    language: "English",
    year: 1994,
    director: "Quentin Tarantino",
    description: "The lives of two mob hitmen, a boxer, a gangster and his wife intertwine in four tales of violence and redemption.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "154 min",
    platforms: ["netflix", "prime"]
  },
  {
    id: 5,
    title: "Schindler's List",
    genre: ["Biography", "Drama", "History"],
    rating: 8.9,
    language: "English",
    year: 1993,
    director: "Steven Spielberg",
    description: "In German-occupied Poland during World War II, industrialist Oskar Schindler gradually becomes concerned for his Jewish workforce.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "195 min",
    platforms: ["netflix", "apple"]
  },
  {
    id: 6,
    title: "Inception",
    genre: ["Action", "Sci-Fi", "Thriller"],
    rating: 8.8,
    language: "English",
    year: 2010,
    director: "Christopher Nolan",
    description: "A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "148 min",
    platforms: ["netflix", "prime", "hbo"]
  },
  {
    id: 7,
    title: "Forrest Gump",
    genre: ["Drama", "Romance"],
    rating: 8.8,
    language: "English",
    year: 1994,
    director: "Robert Zemeckis",
    description: "The presidencies of Kennedy and Johnson through the eyes of an Alabama man with an IQ of 75.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "142 min",
    platforms: ["netflix", "prime", "apple"]
  },
  {
    id: 8,
    title: "Parasite",
    genre: ["Comedy", "Drama", "Thriller"],
    rating: 8.6,
    language: "Korean",
    year: 2019,
    director: "Bong Joon Ho",
    description: "A poor family schemes to become employed by a wealthy family by infiltrating their household.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "132 min",
    platforms: ["netflix", "hulu", "prime"]
  },
  {
    id: 9,
    title: "Spirited Away",
    genre: ["Animation", "Adventure", "Family"],
    rating: 9.2,
    language: "Japanese",
    year: 2001,
    director: "Hayao Miyazaki",
    description: "During her family's move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods and witches.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "125 min",
    platforms: ["netflix", "disney", "hbo"]
  },
  {
    id: 10,
    title: "Amélie",
    genre: ["Comedy", "Romance"],
    rating: 8.3,
    language: "French",
    year: 2001,
    director: "Jean-Pierre Jeunet",
    description: "A shy waitress decides to help others find happiness while grappling with her own isolation.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "122 min",
    platforms: ["netflix", "prime", "mubi"]
  },
  {
    id: 11,
    title: "The Matrix",
    genre: ["Action", "Sci-Fi"],
    rating: 8.7,
    language: "English",
    year: 1999,
    director: "Lana Wachowski, Lilly Wachowski",
    description: "A computer programmer discovers reality as he knows it is a simulation and joins a rebellion.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "136 min",
    platforms: ["netflix", "prime", "hbo", "apple"]
  },
  {
    id: 12,
    title: "Goodfellas",
    genre: ["Biography", "Crime", "Drama"],
    rating: 8.7,
    language: "English",
    year: 1990,
    director: "Martin Scorsese",
    description: "The story of Henry Hill and his life in the mob, covering his relationship with his wife Karen.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "146 min",
    platforms: ["netflix", "prime", "hbo"]
  },
  {
    id: 13,
    title: "Interstellar",
    genre: ["Adventure", "Drama", "Sci-Fi"],
    rating: 8.6,
    language: "English",
    year: 2014,
    director: "Christopher Nolan",
    description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "169 min",
    platforms: ["netflix", "prime", "apple", "hbo"]
  },
  {
    id: 14,
    title: "The Lion King",
    genre: ["Animation", "Adventure", "Drama"],
    rating: 8.5,
    language: "English",
    year: 1994,
    director: "Roger Allers, Rob Minkoff",
    description: "Lion prince Simba and his father are targeted by his bitter uncle, who wants to ascend the throne himself.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "88 min",
    platforms: ["disney", "prime", "apple"]
  },
  {
    id: 15,
    title: "La La Land",
    genre: ["Comedy", "Drama", "Musical"],
    rating: 8.0,
    language: "English",
    year: 2016,
    director: "Damien Chazelle",
    description: "While navigating their careers in Los Angeles, a pianist and an actress fall in love while attempting to reconcile their aspirations for the future.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "128 min",
    platforms: ["netflix", "prime", "hulu", "apple"]
  },
  {
    id: 16,
    title: "Coco",
    genre: ["Animation", "Adventure", "Comedy"],
    rating: 8.4,
    language: "English",
    year: 2017,
    director: "Lee Unkrich, Adrian Molina",
    description: "Aspiring musician Miguel, confronted with his family's ancestral ban on music, enters the Land of the Dead to find his great-great-grandfather.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "105 min"
  },
  {
    id: 17,
    title: "The Grand Budapest Hotel",
    genre: ["Adventure", "Comedy", "Crime"],
    rating: 8.1,
    language: "English",
    year: 2014,
    director: "Wes Anderson",
    description: "A writer encounters the owner of an aging high-class hotel, who tells him of his early years serving as a lobby boy in the hotel's glorious years.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "99 min"
  },
  {
    id: 18,
    title: "Mad Max: Fury Road",
    genre: ["Action", "Adventure", "Sci-Fi"],
    rating: 8.1,
    language: "English",
    year: 2015,
    director: "George Miller",
    description: "In a post-apocalyptic wasteland, a woman rebels against a tyrannical ruler in search for her homeland with the aid of a group of female prisoners.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "120 min"
  },
  {
    id: 19,
    title: "The Shape of Water",
    genre: ["Drama", "Fantasy", "Romance"],
    rating: 7.3,
    language: "English",
    year: 2017,
    director: "Guillermo del Toro",
    description: "At a top secret research facility in the 1960s, a lonely janitor forms a unique relationship with an amphibious creature.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "123 min"
  },
  {
    id: 20,
    title: "Roma",
    genre: ["Drama"],
    rating: 7.7,
    language: "Spanish",
    year: 2018,
    director: "Alfonso Cuarón",
    description: "A year in the life of a middle-class family's maid in Mexico City in the early 1970s.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "135 min"
  },
  {
    id: 21,
    title: "Your Name",
    genre: ["Animation", "Drama", "Fantasy"],
    rating: 8.4,
    language: "Japanese",
    year: 2016,
    director: "Makoto Shinkai",
    description: "Two strangers find themselves linked in a bizarre way. When a connection forms, will distance be the only thing to keep them apart?",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "106 min"
  },
  {
    id: 22,
    title: "The Handmaiden",
    genre: ["Drama", "Romance", "Thriller"],
    rating: 8.1,
    language: "Korean",
    year: 2016,
    director: "Park Chan-wook",
    description: "A woman is hired as a handmaiden to a Japanese heiress, but secretly she is involved in a plot to defraud her.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "145 min"
  },
  {
    id: 23,
    title: "Portrait of a Lady on Fire",
    genre: ["Drama", "Romance"],
    rating: 8.1,
    language: "French",
    year: 2019,
    director: "Céline Sciamma",
    description: "On an isolated island in Brittany at the end of the eighteenth century, a female painter is obliged to paint a wedding portrait of a young woman.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "122 min"
  },
  {
    id: 24,
    title: "The Farewell",
    genre: ["Comedy", "Drama"],
    rating: 7.6,
    language: "English",
    year: 2019,
    director: "Lulu Wang",
    description: "A Chinese family discovers their grandmother has only a short while left to live and decide to keep her in the dark.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "100 min"
  },
  {
    id: 25,
    title: "Minari",
    genre: ["Drama"],
    rating: 7.4,
    language: "English",
    year: 2020,
    director: "Lee Isaac Chung",
    description: "A Korean family starts a farm in 1980s Arkansas.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "115 min"
  },
  // Additional English movies to reach 10
  {
    id: 26,
    title: "The Social Network",
    genre: ["Biography", "Drama"],
    rating: 7.8,
    language: "English",
    year: 2010,
    director: "David Fincher",
    description: "As Harvard student Mark Zuckerberg creates the social networking site that would become known as Facebook, he is sued by the twins who claimed he stole their idea.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "120 min"
  },
  {
    id: 27,
    title: "The Departed",
    genre: ["Crime", "Drama", "Thriller"],
    rating: 8.5,
    language: "English",
    year: 2006,
    director: "Martin Scorsese",
    description: "An undercover cop and a mole in the police attempt to identify each other while infiltrating an Irish gang in South Boston.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "151 min"
  },
  {
    id: 28,
    title: "The Silence of the Lambs",
    genre: ["Crime", "Drama", "Thriller"],
    rating: 8.6,
    language: "English",
    year: 1991,
    director: "Jonathan Demme",
    description: "A young FBI cadet must receive the help of an incarcerated and manipulative cannibal killer to help catch another serial killer.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "118 min"
  },
  {
    id: 29,
    title: "The Green Mile",
    genre: ["Crime", "Drama", "Fantasy"],
    rating: 8.6,
    language: "English",
    year: 1999,
    director: "Frank Darabont",
    description: "The lives of guards on Death Row are affected by one of their charges: a black man accused of child murder and rape.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "189 min"
  },
  {
    id: 30,
    title: "Fight Club",
    genre: ["Drama"],
    rating: 8.8,
    language: "English",
    year: 1999,
    director: "David Fincher",
    description: "An insomniac office worker and a devil-may-care soapmaker form an underground fight club that evolves into something much, much more.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "139 min"
  },
  {
    id: 31,
    title: "The Usual Suspects",
    genre: ["Crime", "Drama", "Mystery"],
    rating: 8.5,
    language: "English",
    year: 1995,
    director: "Bryan Singer",
    description: "A sole survivor tells of the twisty events leading up to a horrific gun battle on a boat, which began when five criminals met at a seemingly random police lineup.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "106 min"
  },
  {
    id: 32,
    title: "Se7en",
    genre: ["Crime", "Drama", "Mystery"],
    rating: 8.6,
    language: "English",
    year: 1995,
    director: "David Fincher",
    description: "Two detectives, a rookie and a veteran, hunt a serial killer who uses the seven deadly sins as his motives.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "127 min"
  },
  // Additional French movies to reach 10
  {
    id: 33,
    title: "The Intouchables",
    genre: ["Biography", "Comedy", "Drama"],
    rating: 8.5,
    language: "French",
    year: 2011,
    director: "Olivier Nakache, Éric Toledano",
    description: "After he becomes a quadriplegic from a paragliding accident, an aristocrat hires a young man from the projects to be his caregiver.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "112 min"
  },
  {
    id: 34,
    title: "La Haine",
    genre: ["Crime", "Drama"],
    rating: 8.1,
    language: "French",
    year: 1995,
    director: "Mathieu Kassovitz",
    description: "24 hours in the lives of three young men in the French suburbs the day after a violent riot.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "98 min"
  },
  {
    id: 35,
    title: "The 400 Blows",
    genre: ["Crime", "Drama"],
    rating: 8.1,
    language: "French",
    year: 1959,
    director: "François Truffaut",
    description: "A young boy, left without attention, delves into a life of petty crime.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "99 min"
  },
  {
    id: 36,
    title: "Breathless",
    genre: ["Crime", "Drama", "Romance"],
    rating: 7.8,
    language: "French",
    year: 1960,
    director: "Jean-Luc Godard",
    description: "A small-time thief steals a car and impulsively murders a motorcycle policeman.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "90 min"
  },
  {
    id: 37,
    title: "The Rules of the Game",
    genre: ["Comedy", "Drama", "Romance"],
    rating: 7.9,
    language: "French",
    year: 1939,
    director: "Jean Renoir",
    description: "A bourgeois life in France at the onset of World War II, as the rich and their poor servants meet up at a French chateau.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "110 min"
  },
  {
    id: 38,
    title: "The Passion of Joan of Arc",
    genre: ["Biography", "Drama", "History"],
    rating: 8.1,
    language: "French",
    year: 1928,
    director: "Carl Theodor Dreyer",
    description: "In 1431, Jeanne d'Arc is placed on trial on charges of heresy. The ecclesiastical jurists attempt to force Jeanne to recant her claims of holy visions.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "110 min"
  },
  {
    id: 39,
    title: "The Umbrellas of Cherbourg",
    genre: ["Drama", "Musical", "Romance"],
    rating: 7.8,
    language: "French",
    year: 1964,
    director: "Jacques Demy",
    description: "A young woman separated from her lover by war faces a life-altering decision.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "91 min"
  },
  {
    id: 40,
    title: "Cleo from 5 to 7",
    genre: ["Drama"],
    rating: 7.7,
    language: "French",
    year: 1962,
    director: "Agnès Varda",
    description: "Agnès Varda eloquently captures Paris in the sixties with this real-time portrait of a singer set adrift in the city as she awaits test results from a doctor.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "90 min"
  },
  {
    id: 41,
    title: "The Wages of Fear",
    genre: ["Adventure", "Drama", "Thriller"],
    rating: 8.0,
    language: "French",
    year: 1953,
    director: "Henri-Georges Clouzot",
    description: "In a decrepit South American village, four men are hired to transport an urgent nitroglycerine shipment without the proper equipment.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "131 min"
  },
  // Additional Japanese movies to reach 10
  {
    id: 42,
    title: "Seven Samurai",
    genre: ["Action", "Adventure", "Drama"],
    rating: 8.6,
    language: "Japanese",
    year: 1954,
    director: "Akira Kurosawa",
    description: "Farmers from a village exploited by bandits hire a veteran samurai, who gathers six other samurai to help them teach the villagers how to defend themselves.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "207 min"
  },
  {
    id: 43,
    title: "Rashomon",
    genre: ["Crime", "Drama", "Mystery"],
    rating: 8.2,
    language: "Japanese",
    year: 1950,
    director: "Akira Kurosawa",
    description: "The rape of a bride and the murder of her samurai husband are recalled from the perspectives of a bandit, the bride, the samurai's ghost, and a woodcutter.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "88 min"
  },
  {
    id: 44,
    title: "Grave of the Fireflies",
    genre: ["Animation", "Drama", "War"],
    rating: 8.5,
    language: "Japanese",
    year: 1988,
    director: "Isao Takahata",
    description: "A young boy and his little sister struggle to survive in Japan during World War II.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "89 min"
  },
  {
    id: 45,
    title: "Princess Mononoke",
    genre: ["Animation", "Action", "Adventure"],
    rating: 8.4,
    language: "Japanese",
    year: 1997,
    director: "Hayao Miyazaki",
    description: "On a journey to find the cure for a Tatarigami's curse, Ashitaka finds himself in the middle of a war between the forest gods and Tatara, a mining colony.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "134 min"
  },
  {
    id: 46,
    title: "My Neighbor Totoro",
    genre: ["Animation", "Adventure", "Family"],
    rating: 8.2,
    language: "Japanese",
    year: 1988,
    director: "Hayao Miyazaki",
    description: "When two girls move to the country to be near their ailing mother, they have adventures with the wondrous forest spirits who live nearby.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "86 min"
  },
  {
    id: 47,
    title: "Akira",
    genre: ["Animation", "Action", "Sci-Fi"],
    rating: 8.0,
    language: "Japanese",
    year: 1988,
    director: "Katsuhiro Otomo",
    description: "A secret military project endangers Neo-Tokyo when it turns a biker gang member into a rampaging psychic psychopath.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "124 min"
  },
  {
    id: 48,
    title: "Perfect Blue",
    genre: ["Animation", "Drama", "Horror"],
    rating: 8.0,
    language: "Japanese",
    year: 1997,
    director: "Satoshi Kon",
    description: "A pop singer gives up her career to become an actress, but she slowly goes insane when she starts being stalked by an obsessed fan.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "81 min"
  },
  {
    id: 49,
    title: "Tokyo Story",
    genre: ["Drama"],
    rating: 8.2,
    language: "Japanese",
    year: 1953,
    director: "Yasujirô Ozu",
    description: "An old couple visit their children and grandchildren in the city, but receive little attention.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "136 min"
  },
  {
    id: 50,
    title: "The Hidden Fortress",
    genre: ["Action", "Adventure", "Drama"],
    rating: 8.1,
    language: "Japanese",
    year: 1958,
    director: "Akira Kurosawa",
    description: "Lured by gold, two greedy peasants escort a man and woman across enemy lines. However, they do not realize that their companions are actually a princess and her general.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "139 min"
  },
  // Additional Korean movies to reach 10
  {
    id: 51,
    title: "Oldboy",
    genre: ["Action", "Drama", "Mystery"],
    rating: 8.4,
    language: "Korean",
    year: 2003,
    director: "Park Chan-wook",
    description: "After being kidnapped and imprisoned for fifteen years, Oh Dae-Su is released, only to find that he must find his captor in five days.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "120 min"
  },
  {
    id: 52,
    title: "Memories of Murder",
    genre: ["Crime", "Drama", "Mystery"],
    rating: 8.1,
    language: "Korean",
    year: 2003,
    director: "Bong Joon Ho",
    description: "In a small Korean province in 1986, two detectives struggle with the case of multiple young women being found raped and murdered by an unknown culprit.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "132 min"
  },
  {
    id: 53,
    title: "Train to Busan",
    genre: ["Action", "Horror", "Thriller"],
    rating: 7.6,
    language: "Korean",
    year: 2016,
    director: "Yeon Sang-ho",
    description: "While a zombie virus breaks out in South Korea, passengers struggle to survive on the train from Seoul to Busan.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "118 min"
  },
  {
    id: 54,
    title: "Burning",
    genre: ["Drama", "Mystery", "Thriller"],
    rating: 7.5,
    language: "Korean",
    year: 2018,
    director: "Lee Chang-dong",
    description: "Jong-su bumps into a girl who used to live in the same neighborhood, who asks him to look after her cat while she's on a trip to Africa.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "148 min"
  },
  {
    id: 55,
    title: "The Host",
    genre: ["Action", "Drama", "Horror"],
    rating: 7.1,
    language: "Korean",
    year: 2006,
    director: "Bong Joon Ho",
    description: "A monster emerges from Seoul's Han River and begins attacking people. One victim's loving family does what it can to rescue her from its clutches.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "120 min"
  },
  {
    id: 56,
    title: "I Saw the Devil",
    genre: ["Action", "Crime", "Drama"],
    rating: 7.8,
    language: "Korean",
    year: 2010,
    director: "Kim Jee-woon",
    description: "A secret agent exacts revenge on a serial killer through a series of captures and releases.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "141 min"
  },
  {
    id: 57,
    title: "Spring, Summer, Fall, Winter... and Spring",
    genre: ["Drama"],
    rating: 8.1,
    language: "Korean",
    year: 2003,
    director: "Kim Ki-duk",
    description: "On an isolated lake, an old monk lives on a small floating temple. The wise monk has a young boy living with him, learning to become a monk.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "103 min"
  },
  {
    id: 58,
    title: "Poetry",
    genre: ["Drama"],
    rating: 7.8,
    language: "Korean",
    year: 2010,
    director: "Lee Chang-dong",
    description: "A sixty-something woman, faced with the discovery of a heinous family crime and in the early stages of Alzheimer's disease, finds strength and purpose when she enrolls in a poetry class.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "139 min"
  },
  {
    id: 59,
    title: "The Wailing",
    genre: ["Horror", "Mystery", "Thriller"],
    rating: 7.5,
    language: "Korean",
    year: 2016,
    director: "Na Hong-jin",
    description: "A stranger arrives in a little village and soon after a mysterious sickness starts spreading. A policeman is drawn into the incident and is forced to solve the mystery in order to save his daughter.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "156 min"
  },
  // Additional Spanish movies to reach 10
  {
    id: 60,
    title: "Pan's Labyrinth",
    genre: ["Drama", "Fantasy", "War"],
    rating: 8.2,
    language: "Spanish",
    year: 2006,
    director: "Guillermo del Toro",
    description: "In the Falangist Spain of 1944, the bookish young stepdaughter of a sadistic army officer escapes into an eerie but captivating fantasy world.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "118 min"
  },
  {
    id: 61,
    title: "Talk to Her",
    genre: ["Drama", "Romance"],
    rating: 7.9,
    language: "Spanish",
    year: 2002,
    director: "Pedro Almodóvar",
    description: "Two men share an odd friendship while they care for two women who are both in deep comas.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "112 min"
  },
  {
    id: 62,
    title: "All About My Mother",
    genre: ["Drama"],
    rating: 7.8,
    language: "Spanish",
    year: 1999,
    director: "Pedro Almodóvar",
    description: "Young Esteban wants to become a writer and also to discover the identity of his second father, a transvestite named Lola.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "101 min"
  },
  {
    id: 63,
    title: "The Secret in Their Eyes",
    genre: ["Crime", "Drama", "Mystery"],
    rating: 8.2,
    language: "Spanish",
    year: 2009,
    director: "Juan José Campanella",
    description: "A retired legal counselor writes a novel hoping to find closure for one of his past unresolved homicide cases and for his unreciprocated love with his superior.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "129 min"
  },
  {
    id: 64,
    title: "The Sea Inside",
    genre: ["Biography", "Drama"],
    rating: 7.8,
    language: "Spanish",
    year: 2004,
    director: "Alejandro Amenábar",
    description: "The real-life story of Spaniard Ramón Sampedro, who fought a thirty-year campaign in favor of euthanasia and his own right to die.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "125 min"
  },
  {
    id: 65,
    title: "Volver",
    genre: ["Comedy", "Drama"],
    rating: 7.6,
    language: "Spanish",
    year: 2006,
    director: "Pedro Almodóvar",
    description: "After her death, a mother returns to her home town in order to fix the situations she couldn't resolve during her life.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "121 min"
  },
  {
    id: 66,
    title: "The Orphanage",
    genre: ["Drama", "Horror", "Mystery"],
    rating: 7.4,
    language: "Spanish",
    year: 2007,
    director: "J.A. Bayona",
    description: "A woman brings her family back to her childhood home, which used to be an orphanage for handicapped children.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "105 min"
  },
  {
    id: 67,
    title: "Open Your Eyes",
    genre: ["Drama", "Romance", "Sci-Fi"],
    rating: 7.8,
    language: "Spanish",
    year: 1997,
    director: "Alejandro Amenábar",
    description: "A very handsome man finds the love of his life, but he suffers an accident and needs to have his face rebuilt by surgery after it is severely disfigured.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "117 min"
  },
  {
    id: 68,
    title: "The Spirit of the Beehive",
    genre: ["Drama"],
    rating: 7.8,
    language: "Spanish",
    year: 1973,
    director: "Víctor Erice",
    description: "In 1940, after watching and being traumatized by the movie Frankenstein, a sensitive seven year-old girl living in a small Spanish village disappears.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "98 min"
  },
  // Tamil movies (10 movies)
  {
    id: 69,
    title: "Nayakan",
    genre: ["Crime", "Drama"],
    rating: 8.4,
    language: "Tamil",
    year: 1987,
    director: "Mani Ratnam",
    description: "A common man's struggles against a corrupt police force put him on the wrong side of the law. He becomes a don, who is loved by many.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "146 min"
  },
  {
    id: 70,
    title: "Anbe Sivam",
    genre: ["Adventure", "Comedy", "Drama"],
    rating: 8.3,
    language: "Tamil",
    year: 2003,
    director: "Sundar C.",
    description: "Two men, one a young advertising executive and the other a middle-aged man with a disfigured face, develop a bond while traveling together.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "160 min"
  },
  {
    id: 71,
    title: "Vikram",
    genre: ["Action", "Crime", "Thriller"],
    rating: 7.8,
    language: "Tamil",
    year: 2022,
    director: "Lokesh Kanagaraj",
    description: "A special agent investigating a case gets involved in a transnational conspiracy and gets trapped in a dangerous web.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "175 min"
  },
  {
    id: 72,
    title: "Super Deluxe",
    genre: ["Comedy", "Drama", "Thriller"],
    rating: 7.7,
    language: "Tamil",
    year: 2019,
    director: "Thiagarajan Kumararaja",
    description: "Four different stories that are connected by a single incident that changes the lives of the characters involved.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "176 min"
  },
  {
    id: 73,
    title: "Kaithi",
    genre: ["Action", "Crime", "Thriller"],
    rating: 7.8,
    language: "Tamil",
    year: 2019,
    director: "Lokesh Kanagaraj",
    description: "A recently released prisoner battles a group of dangerous gangsters while transporting a truck full of poisoned cops.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "147 min"
  },
  {
    id: 74,
    title: "96",
    genre: ["Drama", "Romance"],
    rating: 8.2,
    language: "Tamil",
    year: 2018,
    director: "C. Prem Kumar",
    description: "Two high school sweethearts meet at a reunion after 22 years and reminisce about their past relationship.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "158 min"
  },
  {
    id: 75,
    title: "Pariyerum Perumal",
    genre: ["Crime", "Drama"],
    rating: 8.4,
    language: "Tamil",
    year: 2018,
    director: "Mari Selvaraj",
    description: "A law student from a lower caste begins a friendship with his classmate, a girl who belongs to a higher caste.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "154 min"
  },
  {
    id: 76,
    title: "Asuran",
    genre: ["Action", "Crime", "Drama"],
    rating: 8.2,
    language: "Tamil",
    year: 2019,
    director: "Vetrimaaran",
    description: "The son of a farmer from an underprivileged caste kills a rich, upper caste landlord. How the pacifist father saves his hot-blooded son forms the rest of the story.",
    poster: "https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "141 min"
  },
  {
    id: 77,
    title: "Jai Bhim",
    genre: ["Crime", "Drama", "Mystery"],
    rating: 8.4,
    language: "Tamil",
    year: 2021,
    director: "T.J. Gnanavel",
    description: "When a tribal man is arrested for a case of alleged theft, his wife turns to a human-rights lawyer to help bring justice.",
    poster: "https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "164 min"
  },
  {
    id: 78,
    title: "Karnan",
    genre: ["Action", "Drama"],
    rating: 7.8,
    language: "Tamil",
    year: 2021,
    director: "Mari Selvaraj",
    description: "A young man from an underprivileged caste dreams of becoming a police officer while navigating the challenges of his social position.",
    poster: "https://images.pexels.com/photos/8134848/pexels-photo-8134848.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop",
    duration: "158 min"
  }
];

// Authentication Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // Check if user already exists
    const existingUser = users.find(u => u.username === username || u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }
    
    // Hash password
    const hashedPassword = await hashPassword(password);
    
    // Create new user
    const newUser = {
      id: users.length + 1,
      username,
      email,
      password: hashedPassword,
      role: 'user'
    };
    
    users.push(newUser);
    
    // Generate token
    const token = generateToken(newUser);
    
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Find user
    const user = users.find(u => u.username === username || u.email === username);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Verify password
    const isValidPassword = await verifyPassword(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Generate token
    const token = generateToken(user);
    
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

app.get('/api/auth/profile', authenticateToken, (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      username: req.user.username,
      email: req.user.email,
      role: req.user.role
    }
  });
});

// Admin Routes
app.get('/api/auth/users', authenticateToken, requireAdmin, (req, res) => {
  try {
    // Return users without passwords
    const usersWithoutPasswords = users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
    res.json(usersWithoutPasswords);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/auth/users/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    if (users[userIndex].role === 'admin') {
      return res.status(403).json({ error: 'Cannot delete admin users' });
    }
    
    users.splice(userIndex, 1);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user role
app.put('/api/auth/users/:id/role', authenticateToken, requireAdmin, (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { role } = req.body;
    
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role. Must be "user" or "admin"' });
    }
    
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    users[userIndex].role = role;
    res.json({ message: 'User role updated successfully', user: users[userIndex] });
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Movie Management Routes
app.post('/api/movies', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { title, year, director, description, rating, duration, language, genre, poster, platforms } = req.body;
    
    const newMovie = {
      id: movies.length > 0 ? Math.max(...movies.map(m => m.id)) + 1 : 1,
      title,
      year,
      director,
      description,
      rating,
      duration,
      language,
      genre: Array.isArray(genre) ? genre : [genre],
      poster,
      platforms: Array.isArray(platforms) ? platforms : (platforms ? [platforms] : [])
    };
    
    movies.push(newMovie);
    res.status(201).json(newMovie);
  } catch (error) {
    console.error('Error adding movie:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/movies/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const movieId = parseInt(req.params.id);
    const movieIndex = movies.findIndex(m => m.id === movieId);
    
    if (movieIndex === -1) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    
    const updatedMovie = { ...movies[movieIndex], ...req.body };
    movies[movieIndex] = updatedMovie;
    
    res.json(updatedMovie);
  } catch (error) {
    console.error('Error updating movie:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/movies/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const movieId = parseInt(req.params.id);
    const movieIndex = movies.findIndex(m => m.id === movieId);
    
    if (movieIndex === -1) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    
    movies.splice(movieIndex, 1);
    res.json({ message: 'Movie deleted successfully' });
  } catch (error) {
    console.error('Error deleting movie:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API Routes
app.get('/api/movies', (req, res) => {
  const { language, minRating, maxRating, genres, search } = req.query;
  
  let filteredMovies = movies;
  
  // Filter by language
  if (language && language !== 'all') {
    filteredMovies = filteredMovies.filter(movie => 
      movie.language.toLowerCase() === language.toLowerCase()
    );
  }
  
  // Filter by rating range
  if (minRating) {
    filteredMovies = filteredMovies.filter(movie => 
      movie.rating >= parseFloat(minRating)
    );
  }
  
  if (maxRating) {
    filteredMovies = filteredMovies.filter(movie => 
      movie.rating <= parseFloat(maxRating)
    );
  }
  
  // Filter by genres
  if (genres) {
    const genreArray = genres.split(',');
    filteredMovies = filteredMovies.filter(movie =>
      genreArray.some(genre => 
        movie.genre.some(movieGenre => 
          movieGenre.toLowerCase().includes(genre.toLowerCase())
        )
      )
    );
  }
  
  // Search by title
  if (search) {
    filteredMovies = filteredMovies.filter(movie =>
      movie.title.toLowerCase().includes(search.toLowerCase()) ||
      movie.description.toLowerCase().includes(search.toLowerCase()) ||
      movie.director.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  res.json(filteredMovies);
});

// Get movie by ID
app.get('/api/movies/:id', (req, res) => {
  const movie = movies.find(m => m.id === parseInt(req.params.id));
  if (!movie) {
    return res.status(404).json({ error: 'Movie not found' });
  }
  res.json(movie);
});

// Get recommendations based on a movie
app.get('/api/recommendations/:id', (req, res) => {
  const baseMovie = movies.find(m => m.id === parseInt(req.params.id));
  if (!baseMovie) {
    return res.status(404).json({ error: 'Movie not found' });
  }
  
  // Simple recommendation algorithm based on genre similarity and rating
  const recommendations = movies
    .filter(movie => movie.id !== baseMovie.id)
    .map(movie => {
      const genreMatch = movie.genre.filter(genre => 
        baseMovie.genre.includes(genre)
      ).length;
      const ratingDiff = Math.abs(movie.rating - baseMovie.rating);
      const score = genreMatch * 2 - ratingDiff;
      return { ...movie, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);
    
  res.json(recommendations);
});

// Get all available genres
app.get('/api/genres', (req, res) => {
  const allGenres = movies.reduce((genres, movie) => {
    movie.genre.forEach(genre => {
      if (!genres.includes(genre)) {
        genres.push(genre);
      }
    });
    return genres;
  }, []).sort();
  
  res.json(allGenres);
});

// Get all available languages
app.get('/api/languages', (req, res) => {
  const languages = [...new Set(movies.map(movie => movie.language))].sort();
  res.json(languages);
});

// Visitor Statistics API
app.get('/api/stats/visitors', authenticateToken, requireAdmin, (req, res) => {
  try {
    const today = new Date().toDateString();
    const stats = {
      totalVisits: visitorStats.totalVisits,
      uniqueVisitors: visitorStats.uniqueVisitors.size,
      todayVisits: visitorStats.dailyVisits[today] || 0,
      dailyVisits: visitorStats.dailyVisits,
      pageViews: visitorStats.pageViews,
      topPages: Object.entries(visitorStats.pageViews)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([page, views]) => ({ page, views }))
    };
    res.json(stats);
  } catch (error) {
    console.error('Error fetching visitor stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reset visitor statistics (admin only)
app.post('/api/stats/reset', authenticateToken, requireAdmin, (req, res) => {
  try {
    visitorStats = {
      totalVisits: 0,
      uniqueVisitors: new Set(),
      dailyVisits: {},
      pageViews: {},
      lastReset: new Date().toDateString()
    };
    res.json({ message: 'Visitor statistics reset successfully' });
  } catch (error) {
    console.error('Error resetting visitor stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Catch-all route to serve the frontend for any non-API routes
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'));
});