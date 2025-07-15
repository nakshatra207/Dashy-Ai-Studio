# Dashboard Analytics

A modern, responsive analytics dashboard application built with React and TypeScript. Create, customize, and share interactive dashboards with real-time data visualization.

**Made by Naksatra**

## 🚀 Tech Stack

### Frontend
- **React 18** - Modern UI library with hooks and concurrent features
- **TypeScript** - Type-safe JavaScript for better development experience
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library
- **Recharts** - Composable charting library built on React components

### Backend & Database
- **Supabase** - Open source Firebase alternative
  - PostgreSQL database with real-time subscriptions
  - Row Level Security (RLS) for data protection
  - Built-in authentication
  - Edge Functions for serverless compute

### State Management & Data Fetching
- **TanStack Query (React Query)** - Powerful data synchronization for React
- **React Router DOM** - Declarative routing for React

### UI Components
- **Radix UI** - Unstyled, accessible components
  - Dialog, Select, Dropdown Menu, Toast, Tabs
- **Class Variance Authority (CVA)** - Type-safe component variants
- **Tailwind Merge** - Utility for merging Tailwind classes

### Export & Visualization
- **html2canvas** - Screenshot generation for dashboard exports
- **jsPDF** - PDF generation from HTML content
- **Sonner** - Toast notifications

## 📋 Prerequisites

Before running this project, make sure you have the following installed:

- **Node.js** (version 18 or higher)
- **npm** or **yarn** package manager
- **Git** (for cloning the repository)

## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd dashboard-analytics
```

### 2. Install Dependencies
```bash
npm install
# or
yarn install
```

### 3. Environment Setup
Create a `.env.local` file in the root directory and add your Supabase credentials:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 🚀 Running the Project

### Development Mode

#### Linux & macOS
```bash
# Start the development server
npm run dev

# The application will be available at http://localhost:8080
```

#### Windows
```cmd
# Start the development server
npm run dev

# The application will be available at http://localhost:8080
```

### Production Build

#### Linux & macOS
```bash
# Build for production
npm run build

# Preview the production build
npm run preview
```

#### Windows
```cmd
# Build for production
npm run build

# Preview the production build
npm run preview
```

## 📁 Project Structure

```
dashboard-analytics/
├── public/              # Static assets
├── src/
│   ├── components/      # Reusable UI components
│   │   └── ui/         # Base UI components (buttons, inputs, etc.)
│   ├── hooks/          # Custom React hooks
│   ├── integrations/   # External service integrations
│   │   └── supabase/   # Supabase client and types
│   ├── lib/            # Utility functions and configurations
│   ├── pages/          # Page components
│   └── types/          # TypeScript type definitions
├── supabase/           # Database migrations and functions
├── index.html          # Entry HTML file
├── package.json        # Project dependencies
├── tailwind.config.ts  # Tailwind CSS configuration
├── tsconfig.json       # TypeScript configuration
└── vite.config.ts      # Vite build configuration
```

## 🎯 Key Features

- **Interactive Dashboards** - Create and customize data visualizations
- **Real-time Updates** - Live data synchronization with Supabase
- **Responsive Design** - Works seamlessly on desktop and mobile
- **Export Functionality** - Download dashboards as PDF or images
- **User Authentication** - Secure user management with Supabase Auth
- **Data Sources** - Connect and sync with multiple data sources
- **Alert System** - Set up notifications for important metrics
- **Dashboard Sharing** - Share dashboards with team members

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint for code quality

## 🌐 Browser Support

This application supports all modern browsers including:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 📱 Mobile Support

The application is fully responsive and works on:
- iOS Safari
- Android Chrome
- Mobile browsers with modern JavaScript support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Made by Naksatra** ✨
