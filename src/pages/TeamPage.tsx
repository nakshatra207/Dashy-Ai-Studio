import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  UserPlus, 
  Crown, 
  Shield, 
  Eye,
  Edit,
  Trash2,
  Mail,
  Phone,
  Calendar,
  MoreVertical,
  Settings
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TeamPage = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("members");
  
  const [teamMembers] = useState([
    {
      id: 1,
      name: "Alice Johnson",
      email: "alice@company.com",
      role: "Admin",
      department: "Analytics",
      avatar: "",
      status: "active",
      lastLogin: "2 hours ago",
      dashboards: 8
    },
    {
      id: 2,
      name: "Bob Smith",
      email: "bob@company.com", 
      role: "Editor",
      department: "Sales",
      avatar: "",
      status: "active",
      lastLogin: "1 day ago",
      dashboards: 5
    },
    {
      id: 3,
      name: "Carol Wilson",
      email: "carol@company.com",
      role: "Viewer",
      department: "Marketing",
      avatar: "",
      status: "inactive",
      lastLogin: "1 week ago",
      dashboards: 2
    },
    {
      id: 4,
      name: "David Brown",
      email: "david@company.com",
      role: "Editor",
      department: "Operations",
      avatar: "",
      status: "active", 
      lastLogin: "3 hours ago",
      dashboards: 12
    }
  ]);

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "Admin": return <Crown className="w-4 h-4 text-yellow-500" />;
      case "Editor": return <Edit className="w-4 h-4 text-blue-500" />;
      case "Viewer": return <Eye className="w-4 h-4 text-gray-500" />;
      default: return <Shield className="w-4 h-4 text-gray-500" />;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "Admin": return "bg-yellow-500/20 text-yellow-300 border-yellow-500/30";
      case "Editor": return "bg-blue-500/20 text-blue-300 border-blue-500/30";
      case "Viewer": return "bg-gray-500/20 text-gray-300 border-gray-500/30";
      default: return "bg-gray-500/20 text-gray-300 border-gray-500/30";
    }
  };

  const inviteMember = () => {
    toast({
      title: "Invitation Sent",
      description: "Team member invitation has been sent successfully.",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/50 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl">
              <Users className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Team Management</h1>
              <p className="text-gray-300">Manage your team members and their permissions</p>
            </div>
          </div>
          <Button onClick={inviteMember} className="bg-gradient-to-r from-blue-500 to-cyan-500">
            <UserPlus className="w-4 h-4 mr-2" />
            Invite Member
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Total Members</p>
                  <p className="text-2xl font-bold text-white">{teamMembers.length}</p>
                </div>
                <Users className="w-8 h-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Active Users</p>
                  <p className="text-2xl font-bold text-white">
                    {teamMembers.filter(m => m.status === 'active').length}
                  </p>
                </div>
                <Shield className="w-8 h-8 text-green-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Admins</p>
                  <p className="text-2xl font-bold text-white">
                    {teamMembers.filter(m => m.role === 'Admin').length}
                  </p>
                </div>
                <Crown className="w-8 h-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Total Dashboards</p>
                  <p className="text-2xl font-bold text-white">
                    {teamMembers.reduce((acc, m) => acc + m.dashboards, 0)}
                  </p>
                </div>
                <Eye className="w-8 h-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-3 w-full bg-black/20 backdrop-blur-xl border border-white/10">
            <TabsTrigger value="members" className="data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-300">
              <Users className="w-4 h-4 mr-2" />
              Team Members
            </TabsTrigger>
            <TabsTrigger value="permissions" className="data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-300">
              <Shield className="w-4 h-4 mr-2" />
              Permissions
            </TabsTrigger>
            <TabsTrigger value="invite" className="data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-300">
              <UserPlus className="w-4 h-4 mr-2" />
              Invite Users
            </TabsTrigger>
          </TabsList>

          {/* Team Members */}
          <TabsContent value="members" className="space-y-6">
            <div className="grid gap-4">
              {teamMembers.map((member) => (
                <Card key={member.id} className="bg-white/5 border-white/10 backdrop-blur-xl hover:bg-white/10 transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={member.avatar} />
                          <AvatarFallback className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
                            {member.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-semibold text-white">{member.name}</h3>
                            <Badge className={`${getRoleBadgeColor(member.role)} border-0 flex items-center gap-1`}>
                              {getRoleIcon(member.role)}
                              {member.role}
                            </Badge>
                            <Badge variant={member.status === 'active' ? 'default' : 'secondary'} 
                                   className={member.status === 'active' ? 'bg-green-500/20 text-green-300 border-green-500/30' : ''}>
                              {member.status}
                            </Badge>
                          </div>
                          <p className="text-gray-300 flex items-center gap-2">
                            <Mail className="w-4 h-4" />
                            {member.email}
                          </p>
                          <p className="text-sm text-gray-400">{member.department} • Last login: {member.lastLogin}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="text-sm text-gray-400">Dashboards</p>
                          <p className="text-xl font-bold text-white">{member.dashboards}</p>
                        </div>
                        <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Permissions */}
          <TabsContent value="permissions" className="space-y-6">
            <div className="grid gap-6">
              <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Crown className="w-5 h-5 text-yellow-500" />
                    Admin Permissions
                  </CardTitle>
                  <CardDescription className="text-gray-300">
                    Full access to all features and settings
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-gray-300">
                    <li>• Create, edit, and delete dashboards</li>
                    <li>• Manage team members and permissions</li>
                    <li>• Access all data sources</li>
                    <li>• Configure system settings</li>
                    <li>• Export and share dashboards</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Edit className="w-5 h-5 text-blue-500" />
                    Editor Permissions
                  </CardTitle>
                  <CardDescription className="text-gray-300">
                    Can create and modify content
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-gray-300">
                    <li>• Create and edit dashboards</li>
                    <li>• Access assigned data sources</li>
                    <li>• Share dashboards with team</li>
                    <li>• Export dashboard data</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Eye className="w-5 h-5 text-gray-500" />
                    Viewer Permissions
                  </CardTitle>
                  <CardDescription className="text-gray-300">
                    Read-only access to dashboards
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-gray-300">
                    <li>• View assigned dashboards</li>
                    <li>• Filter and interact with data</li>
                    <li>• Export dashboard views</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Invite Users */}
          <TabsContent value="invite" className="space-y-6">
            <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <UserPlus className="w-5 h-5" />
                  Invite New Team Member
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Send an invitation to join your analytics team
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="invite-email" className="text-white">Email Address</Label>
                    <Input
                      id="invite-email"
                      type="email"
                      placeholder="colleague@company.com"
                      className="bg-white/10 border-white/20 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="invite-role" className="text-white">Role</Label>
                    <select 
                      id="invite-role"
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-md text-white"
                    >
                      <option value="viewer">Viewer</option>
                      <option value="editor">Editor</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="invite-message" className="text-white">Personal Message (Optional)</Label>
                  <textarea
                    id="invite-message"
                    placeholder="Welcome to our analytics team!"
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-md text-white h-20 resize-none"
                  />
                </div>
                
                <Button onClick={inviteMember} className="w-full bg-gradient-to-r from-blue-500 to-cyan-500">
                  <Mail className="w-4 h-4 mr-2" />
                  Send Invitation
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default TeamPage;