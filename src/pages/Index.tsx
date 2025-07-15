import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart3, 
  Sparkles, 
  Upload, 
  Zap, 
  Brain, 
  TrendingUp, 
  Database, 
  Share2,
  ArrowRight,
  Bot,
  Play,
  Users,
  Star,
  Heart,
  Plus,
  LayoutDashboard,
  FileSpreadsheet,
  Settings2,
  Target,
  Lightbulb,
  ChevronRight
} from "lucide-react";
import { useDashboardStore } from "@/store/dashboardStore";

const Index = () => {
  const [currentFeature, setCurrentFeature] = useState(0);
  const navigate = useNavigate();
  const { dashboards, createDashboard, setCurrentDashboard } = useDashboardStore();

  const features = [
    {
      icon: Brain,
      title: "AI-Powered Analytics",
      description: "Ask questions in natural language and get instant insights",
      gradient: "from-purple-500 to-pink-500"
    },
    {
      icon: Zap,
      title: "Real-time Processing",
      description: "Lightning-fast data processing with live updates",
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      icon: TrendingUp,
      title: "Predictive Insights",
      description: "Advanced forecasting and trend analysis",
      gradient: "from-green-500 to-emerald-500"
    },
    {
      icon: Share2,
      title: "Smart Collaboration",
      description: "Share dashboards with advanced security controls",
      gradient: "from-orange-500 to-red-500"
    }
  ];

  const steps = [
    {
      number: "01",
      title: "Upload Your Data",
      description: "Simply drag & drop your Excel, CSV files or connect to databases",
      icon: Upload
    },
    {
      number: "02", 
      title: "Ask AI Questions",
      description: "Use natural language to explore your data and discover insights",
      icon: Bot
    },
    {
      number: "03",
      title: "Generate Dashboards",
      description: "Get beautiful, interactive dashboards created automatically",
      icon: BarChart3
    },
    {
      number: "04",
      title: "Share & Collaborate",
      description: "Share insights with your team and make data-driven decisions",
      icon: Users
    }
  ];

  const handleCreateDashboard = () => {
    const name = `Dashboard ${dashboards.length + 1}`;
    const dashboardId = createDashboard(name);
    navigate(`/dashboard/${dashboardId}`);
  };

  const handleOpenDashboard = (dashboardId: string) => {
    const dashboard = dashboards.find(d => d.id === dashboardId);
    if (dashboard) {
      setCurrentDashboard(dashboard);
      navigate(`/dashboard/${dashboardId}`);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [features.length]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation */}
      <nav className="border-b border-white/10 bg-black/20 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">Analytics Pro</span>
              <Badge variant="secondary" className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                AI-Powered
              </Badge>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <Link to="/data">
                  <Button variant="ghost" className="text-white hover:bg-white/10">
                    Dashboard
                  </Button>
                </Link>
                <Button onClick={handleCreateDashboard} className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                  <Plus className="mr-2 h-4 w-4" />
                  New Dashboard
                </Button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-blue-500/10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-fade-in-up">
            <Badge className="mb-6 bg-purple-500/20 text-purple-300 border-purple-500/30 text-sm">
              ✨ Powered by Advanced AI Technology
            </Badge>
            
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Transform Data Into
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                {" "}AI Insights
              </span>
            </h1>
            
            <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
              The most intuitive analytics platform designed for everyone. Upload your data, ask questions in plain English, 
              and get beautiful dashboards powered by cutting-edge artificial intelligence.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <div className="flex gap-4">
                <Link to="/upload">
                  <Button size="lg" className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-lg px-8 py-4">
                    <Upload className="mr-2 h-5 w-5" />
                    Upload Data Now
                  </Button>
                </Link>
                <Button onClick={handleCreateDashboard} size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 text-lg px-8 py-4">
                  <LayoutDashboard className="mr-2 h-5 w-5" />
                  Create Dashboard
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-center space-x-8 text-gray-400 text-sm">
              <div className="flex items-center">
                <Star className="w-4 h-4 text-yellow-400 mr-2" />
                <span>No Code Required</span>
              </div>
              <div className="flex items-center">
                <Star className="w-4 h-4 text-yellow-400 mr-2" />
                <span>Beginner Friendly</span>
              </div>
              <div className="flex items-center">
                <Star className="w-4 h-4 text-yellow-400 mr-2" />
                <span>Enterprise Ready</span>
              </div>
            </div>
          </div>
        </div>

        {/* Animated Background Elements */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl animate-pulse delay-1000" />
      </section>

      {/* How It Works */}
      <section className="py-20 bg-black/20 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Get Started in 
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent"> 4 Simple Steps</span>
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              No technical expertise required. Our AI guides you through every step of the journey.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <Card key={index} className="bg-white/5 border-white/10 backdrop-blur-xl hover:bg-white/10 transition-all duration-300 group">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-4 w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <step.icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-3xl font-bold text-purple-400 mb-2">{step.number}</div>
                  <CardTitle className="text-white text-lg">{step.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-300 text-center">
                    {step.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Powerful AI Features
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Everything you need to turn raw data into actionable business insights
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="bg-white/5 border-white/10 backdrop-blur-xl hover:bg-white/10 transition-all duration-300 group cursor-pointer">
                <CardHeader>
                  <div className={`w-12 h-12 bg-gradient-to-r ${feature.gradient} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-white text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-300">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* User Dashboards Section */}
      {dashboards.length > 0 && (
        <section className="py-20 bg-black/20 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">Your Dashboards</h2>
                <p className="text-gray-300">Continue working on your analytics projects</p>
              </div>
              <div className="flex gap-3">
                <Link to="/upload">
                  <Button variant="outline" className="border-white/30 text-white hover:bg-white/10">
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Data
                  </Button>
                </Link>
                <Button onClick={handleCreateDashboard} className="bg-gradient-to-r from-purple-500 to-pink-500">
                  <Plus className="mr-2 h-4 w-4" />
                  New Dashboard
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dashboards.slice(0, 6).map((dashboard, index) => (
                <Card 
                  key={dashboard.id} 
                  className="bg-white/5 border-white/10 backdrop-blur-xl hover:bg-white/10 transition-all duration-300 cursor-pointer group"
                  onClick={() => handleOpenDashboard(dashboard.id)}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-white text-lg">{dashboard.name}</CardTitle>
                      <LayoutDashboard className="h-5 w-5 text-gray-400 group-hover:text-purple-400 transition-colors" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">Widgets</span>
                        <Badge variant="secondary" className="bg-purple-500/20 text-purple-300">
                          {dashboard.widgets.length}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">Last updated</span>
                        <span className="text-gray-400">
                          {dashboard.updatedAt.toLocaleDateString()}
                        </span>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full border-white/30 text-white hover:bg-purple-500 hover:border-purple-500 transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDashboard(dashboard.id);
                        }}
                      >
                        Open Dashboard
                        <ChevronRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {dashboards.length > 6 && (
              <div className="text-center mt-8">
                <Link to="/data">
                  <Button variant="outline" className="border-white/30 text-white hover:bg-white/10">
                    View All Dashboards
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-black/40 backdrop-blur-xl border-t border-white/10 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">Analytics Pro</span>
            </div>
            
            <div className="flex items-center space-x-2 text-gray-400">
              <span>Made with</span>
              <Heart className="w-4 h-4 text-red-400" />
              <span>by</span>
              <span className="text-white font-semibold">Nakshatra Mudgil</span>
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-white/10 text-center text-gray-400">
            <p>&copy; 2025 Analytics Pro. Transform your data with the power of artificial intelligence.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
