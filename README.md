# 🎮 EduPlay Adventures

An interactive educational gaming platform that makes learning fun through engaging gameplay. Learn science, English, and chemistry through immersive mini-games designed for students of all ages.

## ✨ Features

- **Multiple Educational Games**
  - 📚 **English Sprint Game** - Improve your English language skills
  - 🌱 **Photosynthesis Lab** - Understand photosynthesis through interactive simulation
  - 💧 **Sodium Water Lab** - Learn chemistry through hands-on experiments
  - 🧪 **Mixture Fix** - Master mixture and separation techniques

- **User Authentication** - Secure login with Supabase
- **Leaderboard System** - Track your progress and compete with others
- **User Profiles** - Manage your learning journey
- **Responsive Design** - Works on desktop, tablet, and mobile devices
- **Modern UI** - Built with Tailwind CSS and shadcn/ui components

## 🚀 Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Backend**: Supabase (PostgreSQL)
- **Package Manager**: Bun/npm
- **ESLint**: Code quality enforcement

## 📋 Prerequisites

- Node.js (v16 or higher) or Bun
- npm or Bun package manager
- A Supabase account (for backend services)

## 🔧 Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/eduplay-adventures.git
cd eduplay-adventures
```

2. **Install dependencies**
```bash
npm install
# or
bun install
```

3. **Set up environment variables**
Create a `.env.local` file in the `eduplay-adventures` directory:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. **Start the development server**
```bash
npm run dev
# or
bun run dev
```

The application will be available at `http://localhost:5173`

## 📁 Project Structure

```
eduplay-adventures/
├── src/
│   ├── components/          # Reusable React components
│   │   ├── ui/             # shadcn/ui components
│   │   ├── GameCard.tsx    # Game card component
│   │   └── Navbar.tsx      # Navigation bar
│   ├── games/              # Educational games
│   │   ├── EnglishSprintGame.tsx
│   │   ├── PhotosynthesisLab.tsx
│   │   ├── SodiumWaterLab.tsx
│   │   └── MixtureFix.tsx
│   ├── pages/              # Page components
│   │   ├── Index.tsx       # Home page
│   │   ├── Games.tsx       # Games listing
│   │   ├── GamePlay.tsx    # Game play view
│   │   ├── Auth.tsx        # Authentication
│   │   ├── Profile.tsx     # User profile
│   │   ├── Leaderboard.tsx # Leaderboard
│   │   └── NotFound.tsx    # 404 page
│   ├── integrations/       # External service integrations
│   │   └── supabase/       # Supabase client & types
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utility functions
│   ├── App.tsx             # Main app component
│   └── main.tsx            # Entry point
├── supabase/               # Supabase configuration & migrations
└── vite.config.ts          # Vite configuration
```

## 🎮 How to Play

1. **Sign Up/Login** - Create an account or log in to your existing account
2. **Browse Games** - Explore available educational games
3. **Play & Learn** - Engage with interactive games to improve your skills
4. **Track Progress** - Monitor your scores on the leaderboard
5. **Complete Challenges** - Master all games to become a champion

## 📊 Available Games

### English Sprint Game
Challenge yourself with English language exercises and improve your vocabulary and grammar skills in a fun, fast-paced environment.

### Photosynthesis Lab 🌱
Explore the process of photosynthesis through an interactive laboratory. Understand how plants convert light into energy.

### Sodium Water Lab 💧
Conduct a virtual chemistry experiment by mixing sodium with water and observe the chemical reaction. Learn about chemical properties and reactions.

### Mixture Fix 🧪
Master the art of separating mixtures using various laboratory techniques. Practice filtration, evaporation, and other separation methods.

## 🛠️ Development

### Build for Production
```bash
npm run build
# or
bun run build
```

### Run Linter
```bash
npm run lint
# or
bun run lint
```

### Type Checking
```bash
npm run type-check
```

## 📝 Database Migrations

The database schema is managed through Supabase migrations located in `supabase/migrations/`. These are automatically applied when deploying to Supabase.

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📖 Learning Resources

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typedocs.org/docs/handbook/)
- [Vite Guide](https://vitejs.dev/guide/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Supabase Documentation](https://supabase.com/docs)

## ⚙️ Configuration

### Tailwind CSS
Configure styles in `tailwind.config.ts`

### TypeScript
Update type definitions in `tsconfig.json`

### ESLint
Adjust linting rules in `eslint.config.js`

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Support

If you encounter any issues or have questions:
- Open an issue on GitHub
- Check existing issues for solutions
- Join our community discussions

## 🎓 Educational Note

EduPlay Adventures is designed for educational purposes. Games are created to make learning engaging and interactive. Educators are encouraged to use this platform in classroom settings.

---

**Happy Learning! 🚀**

Made with ❤️ for students and educators everywhere.
