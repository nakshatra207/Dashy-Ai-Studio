import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Database, 
  Plus, 
  Settings,
  CheckCircle,
  XCircle,
  RefreshCw,
  Globe,
  Server,
  FileSpreadsheet,
  Cloud,
  Zap,
  Link,
  AlertCircle,
  Download
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const DataSourcesPage = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("sources");
  
  const [dataSources] = useState([
    {
      id: 1,
      name: "Sales Database",
      type: "PostgreSQL",
      status: "connected",
      lastSync: "2 minutes ago",
      records: "1.2M",
      tables: 15,
      icon: Database,
      color: "blue"
    },
    {
      id: 2,
      name: "Marketing Analytics",
      type: "Google Analytics",
      status: "connected", 
      lastSync: "5 minutes ago",
      records: "850K",
      tables: 8,
      icon: Globe,
      color: "green"
    },
    {
      id: 3,
      name: "Financial Reports",
      type: "Excel/CSV",
      status: "error",
      lastSync: "1 hour ago",
      records: "45K",
      tables: 3,
      icon: FileSpreadsheet,
      color: "red"
    },
    {
      id: 4,
      name: "Cloud Storage",
      type: "AWS S3",
      status: "syncing",
      lastSync: "Syncing now...",
      records: "2.1M",
      tables: 22,
      icon: Cloud,
      color: "purple"
    },
    {
      id: 5,
      name: "API Integration",
      type: "REST API",
      status: "connected",
      lastSync: "1 minute ago", 
      records: "650K",
      tables: 12,
      icon: Zap,
      color: "orange"
    }
  ]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "connected": return <CheckCircle className="w-4 h-4 text-green-400" />;
      case "error": return <XCircle className="w-4 h-4 text-red-400" />;
      case "syncing": return <RefreshCw className="w-4 h-4 text-blue-400 animate-spin" />;
      default: return <AlertCircle className="w-4 h-4 text-yellow-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "connected": return "bg-green-500/20 text-green-300 border-green-500/30";
      case "error": return "bg-red-500/20 text-red-300 border-red-500/30";
      case "syncing": return "bg-blue-500/20 text-blue-300 border-blue-500/30";
      default: return "bg-yellow-500/20 text-yellow-300 border-yellow-500/30";
    }
  };

  const addDataSource = () => {
    toast({
      title: "Data Source Added",
      description: "New data source has been configured successfully.",
    });
  };

  const syncDataSource = (name: string) => {
    toast({
      title: "Sync Started", 
      description: `Syncing data from ${name}...`,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/50 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl">
              <Database className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Data Sources</h1>
              <p className="text-gray-300">Connect and manage your data connections</p>
            </div>
          </div>
          <Button onClick={addDataSource} className="bg-gradient-to-r from-emerald-500 to-teal-500">
            <Plus className="w-4 h-4 mr-2" />
            Add Data Source
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Total Sources</p>
                  <p className="text-2xl font-bold text-white">{dataSources.length}</p>
                </div>
                <Database className="w-8 h-8 text-emerald-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Connected</p>
                  <p className="text-2xl font-bold text-white">
                    {dataSources.filter(s => s.status === 'connected').length}
                  </p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Total Records</p>
                  <p className="text-2xl font-bold text-white">4.8M+</p>
                </div>
                <Server className="w-8 h-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Active Syncs</p>
                  <p className="text-2xl font-bold text-white">
                    {dataSources.filter(s => s.status === 'syncing').length}
                  </p>
                </div>
                <RefreshCw className="w-8 h-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-3 w-full bg-black/20 backdrop-blur-xl border border-white/10">
            <TabsTrigger value="sources" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-300">
              <Database className="w-4 h-4 mr-2" />
              Data Sources
            </TabsTrigger>
            <TabsTrigger value="connections" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-300">
              <Link className="w-4 h-4 mr-2" />
              Connections
            </TabsTrigger>
            <TabsTrigger value="add-new" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-300">
              <Plus className="w-4 h-4 mr-2" />
              Add New
            </TabsTrigger>
          </TabsList>

          {/* Data Sources */}
          <TabsContent value="sources" className="space-y-6">
            <div className="grid gap-4">
              {dataSources.map((source) => {
                const IconComponent = source.icon;
                return (
                  <Card key={source.id} className="bg-white/5 border-white/10 backdrop-blur-xl hover:bg-white/10 transition-all duration-300">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className={`p-3 bg-${source.color}-500/20 rounded-xl`}>
                            <IconComponent className={`w-8 h-8 text-${source.color}-400`} />
                          </div>
                          
                          <div>
                            <div className="flex items-center gap-3">
                              <h3 className="text-lg font-semibold text-white">{source.name}</h3>
                              <Badge className={`${getStatusBadge(source.status)} border-0 flex items-center gap-1`}>
                                {getStatusIcon(source.status)}
                                {source.status}
                              </Badge>
                            </div>
                            <p className="text-gray-300">{source.type}</p>
                            <p className="text-sm text-gray-400">Last sync: {source.lastSync}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-6">
                          <div className="text-center">
                            <p className="text-sm text-gray-400">Records</p>
                            <p className="text-lg font-bold text-white">{source.records}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-gray-400">Tables</p>
                            <p className="text-lg font-bold text-white">{source.tables}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="border-white/30 text-white hover:bg-white/10"
                              onClick={() => syncDataSource(source.name)}
                            >
                              <RefreshCw className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="border-white/30 text-white hover:bg-white/10"
                            >
                              <Settings className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Connections */}
          <TabsContent value="connections" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Database className="w-5 h-5 text-blue-500" />
                    Database Connections
                  </CardTitle>
                  <CardDescription className="text-gray-300">
                    Configure database connection settings
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-white">Connection String</Label>
                    <Input 
                      placeholder="postgresql://user:pass@host:port/db"
                      className="bg-white/10 border-white/20 text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-white">Host</Label>
                      <Input 
                        placeholder="localhost"
                        className="bg-white/10 border-white/20 text-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-white">Port</Label>
                      <Input 
                        placeholder="5432"
                        className="bg-white/10 border-white/20 text-white"
                      />
                    </div>
                  </div>
                  <Button className="w-full bg-gradient-to-r from-blue-500 to-cyan-500">
                    Test Connection
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Globe className="w-5 h-5 text-green-500" />
                    API Connections
                  </CardTitle>
                  <CardDescription className="text-gray-300">
                    Connect to REST APIs and web services
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-white">API Endpoint</Label>
                    <Input 
                      placeholder="https://api.example.com/v1"
                      className="bg-white/10 border-white/20 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white">API Key</Label>
                    <Input 
                      type="password"
                      placeholder="••••••••••••••••"
                      className="bg-white/10 border-white/20 text-white"
                    />
                  </div>
                  <Button className="w-full bg-gradient-to-r from-green-500 to-emerald-500">
                    Connect API
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Add New */}
          <TabsContent value="add-new" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[
                { name: "PostgreSQL", icon: Database, color: "blue", description: "Connect to PostgreSQL databases" },
                { name: "MySQL", icon: Database, color: "orange", description: "Connect to MySQL databases" },
                { name: "Google Analytics", icon: Globe, color: "red", description: "Import Google Analytics data" },
                { name: "Excel/CSV", icon: FileSpreadsheet, color: "green", description: "Upload Excel or CSV files" },
                { name: "AWS S3", icon: Cloud, color: "yellow", description: "Connect to AWS S3 buckets" },
                { name: "REST API", icon: Zap, color: "purple", description: "Connect to REST API endpoints" }
              ].map((connector, index) => (
                <Card key={index} className="bg-white/5 border-white/10 backdrop-blur-xl hover:bg-white/10 transition-all duration-300 cursor-pointer group">
                  <CardContent className="p-6 text-center">
                    <div className={`mx-auto mb-4 w-16 h-16 bg-${connector.color}-500/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <connector.icon className={`w-8 h-8 text-${connector.color}-400`} />
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">{connector.name}</h3>
                    <p className="text-sm text-gray-400 mb-4">{connector.description}</p>
                    <Button 
                      onClick={addDataSource}
                      variant="outline" 
                      className="border-white/30 text-white hover:bg-white/10 w-full"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Connect
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default DataSourcesPage;