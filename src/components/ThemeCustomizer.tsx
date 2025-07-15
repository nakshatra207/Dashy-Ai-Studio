import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Slider } from './ui/slider';
import { Switch } from './ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { ColorPicker } from './ui/color-picker';
import { useThemeStore } from '@/store/themeStore';
import { Palette, Type, Settings, Save, RotateCcw, Eye, Download, Upload } from 'lucide-react';
import { toast } from './ui/use-toast';

export function ThemeCustomizer() {
  const {
    currentTheme,
    isDark,
    colors,
    typography,
    presets,
    customPresets,
    setTheme,
    toggleDarkMode,
    updateColors,
    updateTypography,
    saveCustomPreset,
    deleteCustomPreset,
    resetToDefault
  } = useThemeStore();

  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [presetDescription, setPresetDescription] = useState('');

  const handleSavePreset = () => {
    if (!presetName.trim()) {
      toast({ title: 'Error', description: 'Please enter a preset name', variant: 'destructive' });
      return;
    }
    
    saveCustomPreset(presetName, presetDescription);
    setPresetName('');
    setPresetDescription('');
    setSaveDialogOpen(false);
    toast({ title: 'Success', description: 'Custom preset saved!' });
  };

  const exportTheme = () => {
    const themeData = {
      name: presetName || 'Custom Theme',
      colors,
      typography,
      isDark,
      version: '1.0'
    };
    
    const blob = new Blob([JSON.stringify(themeData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${themeData.name.toLowerCase().replace(/\s+/g, '-')}-theme.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({ title: 'Success', description: 'Theme exported successfully!' });
  };

  const importTheme = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const themeData = JSON.parse(e.target?.result as string);
        updateColors(themeData.colors);
        updateTypography(themeData.typography);
        toast({ title: 'Success', description: 'Theme imported successfully!' });
      } catch (error) {
        toast({ title: 'Error', description: 'Invalid theme file', variant: 'destructive' });
      }
    };
    reader.readAsText(file);
  };

  const googleFonts = [
    'Inter',
    'Roboto',
    'Open Sans',
    'Lato',
    'Montserrat',
    'Source Sans Pro',
    'Poppins',
    'Nunito',
    'Playfair Display',
    'Merriweather',
    'Raleway',
    'Ubuntu',
    'Work Sans',
    'Crimson Text',
    'Lora'
  ];

  return (
    <div className="w-full max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Theme Customizer</h2>
          <p className="text-muted-foreground">Customize colors, fonts, and appearance</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={resetToDefault}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
          <Button variant="outline" size="sm" onClick={exportTheme}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <label>
            <Button variant="outline" size="sm" asChild>
              <span>
                <Upload className="w-4 h-4 mr-2" />
                Import
              </span>
            </Button>
            <input
              type="file"
              accept=".json"
              onChange={importTheme}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      <Tabs defaultValue="presets" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="presets">
            <Eye className="w-4 h-4 mr-2" />
            Presets
          </TabsTrigger>
          <TabsTrigger value="colors">
            <Palette className="w-4 h-4 mr-2" />
            Colors
          </TabsTrigger>
          <TabsTrigger value="typography">
            <Type className="w-4 h-4 mr-2" />
            Typography
          </TabsTrigger>
          <TabsTrigger value="advanced">
            <Settings className="w-4 h-4 mr-2" />
            Advanced
          </TabsTrigger>
        </TabsList>

        <TabsContent value="presets" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Theme Presets</CardTitle>
              <CardDescription>Choose from pre-built themes or create your own</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Dark Mode</Label>
                <Switch checked={isDark} onCheckedChange={toggleDarkMode} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {presets.map((preset) => (
                  <Card
                    key={preset.id}
                    className={`cursor-pointer transition-all hover:ring-2 hover:ring-primary/20 ${
                      currentTheme === preset.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => setTheme(preset.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{preset.name}</h3>
                        <Badge variant={preset.isDark ? 'secondary' : 'outline'}>
                          {preset.isDark ? 'Dark' : 'Light'}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{preset.description}</p>
                      <div className="flex space-x-1">
                        <div 
                          className="w-6 h-6 rounded-sm border" 
                          style={{ backgroundColor: `hsl(${preset.colors.primary})` }} 
                        />
                        <div 
                          className="w-6 h-6 rounded-sm border" 
                          style={{ backgroundColor: `hsl(${preset.colors.dashboardSuccess})` }} 
                        />
                        <div 
                          className="w-6 h-6 rounded-sm border" 
                          style={{ backgroundColor: `hsl(${preset.colors.dashboardWarning})` }} 
                        />
                        <div 
                          className="w-6 h-6 rounded-sm border" 
                          style={{ backgroundColor: `hsl(${preset.colors.dashboardInfo})` }} 
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {customPresets.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <h3 className="font-semibold mb-3">Custom Presets</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {customPresets.map((preset) => (
                        <Card
                          key={preset.id}
                          className={`cursor-pointer transition-all hover:ring-2 hover:ring-primary/20 ${
                            currentTheme === preset.id ? 'ring-2 ring-primary' : ''
                          }`}
                          onClick={() => setTheme(preset.id)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-2">
                              <h3 className="font-semibold">{preset.name}</h3>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline">Custom</Badge>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteCustomPreset(preset.id);
                                  }}
                                >
                                  ×
                                </Button>
                              </div>
                            </div>
                            <p className="text-sm text-muted-foreground">{preset.description}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full">
                    <Save className="w-4 h-4 mr-2" />
                    Save Current as Preset
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Save Custom Preset</DialogTitle>
                    <DialogDescription>
                      Save your current theme customizations as a reusable preset
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="preset-name">Preset Name</Label>
                      <Input
                        id="preset-name"
                        value={presetName}
                        onChange={(e) => setPresetName(e.target.value)}
                        placeholder="My Custom Theme"
                      />
                    </div>
                    <div>
                      <Label htmlFor="preset-description">Description (Optional)</Label>
                      <Input
                        id="preset-description"
                        value={presetDescription}
                        onChange={(e) => setPresetDescription(e.target.value)}
                        placeholder="A beautiful custom theme"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setSaveDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleSavePreset}>Save Preset</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="colors" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Core Colors</CardTitle>
                <CardDescription>Primary interface colors</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ColorPicker
                  label="Primary"
                  value={colors.primary}
                  onChange={(value) => updateColors({ primary: value, ring: value })}
                />
                <ColorPicker
                  label="Secondary"
                  value={colors.secondary}
                  onChange={(value) => updateColors({ secondary: value })}
                />
                <ColorPicker
                  label="Background"
                  value={colors.background}
                  onChange={(value) => updateColors({ background: value })}
                />
                <ColorPicker
                  label="Foreground"
                  value={colors.foreground}
                  onChange={(value) => updateColors({ foreground: value })}
                />
                <ColorPicker
                  label="Border"
                  value={colors.border}
                  onChange={(value) => updateColors({ border: value, input: value })}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Dashboard Colors</CardTitle>
                <CardDescription>Dashboard-specific colors</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ColorPicker
                  label="Success"
                  value={colors.dashboardSuccess}
                  onChange={(value) => updateColors({ dashboardSuccess: value })}
                />
                <ColorPicker
                  label="Warning"
                  value={colors.dashboardWarning}
                  onChange={(value) => updateColors({ dashboardWarning: value })}
                />
                <ColorPicker
                  label="Info"
                  value={colors.dashboardInfo}
                  onChange={(value) => updateColors({ dashboardInfo: value })}
                />
                <ColorPicker
                  label="Error"
                  value={colors.dashboardError}
                  onChange={(value) => updateColors({ dashboardError: value })}
                />
                <ColorPicker
                  label="Accent"
                  value={colors.dashboardAccent}
                  onChange={(value) => updateColors({ dashboardAccent: value })}
                />
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Chart Colors</CardTitle>
                <CardDescription>Colors used in charts and data visualizations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {Array.from({ length: 10 }, (_, i) => (
                    <ColorPicker
                      key={i}
                      label={`Chart ${i + 1}`}
                      value={colors[`chart${i + 1}` as keyof typeof colors]}
                      onChange={(value) => updateColors({ [`chart${i + 1}`]: value } as any)}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="typography" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Font Families</CardTitle>
                <CardDescription>Choose fonts for different text types</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Sans Serif Font</Label>
                  <Select
                    value={typography.fontFamily.sans.split(',')[0].trim().replace(/['"]/g, '')}
                    onValueChange={(value) => 
                      updateTypography({
                        fontFamily: {
                          ...typography.fontFamily,
                          sans: `${value}, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
                        }
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {googleFonts.map((font) => (
                        <SelectItem key={font} value={font}>
                          <span style={{ fontFamily: font }}>{font}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Monospace Font</Label>
                  <Select
                    value={typography.fontFamily.mono.split(',')[0].trim().replace(/['"]/g, '')}
                    onValueChange={(value) => 
                      updateTypography({
                        fontFamily: {
                          ...typography.fontFamily,
                          mono: `${value}, Consolas, monospace`
                        }
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="JetBrains Mono">JetBrains Mono</SelectItem>
                      <SelectItem value="Fira Code">Fira Code</SelectItem>
                      <SelectItem value="Source Code Pro">Source Code Pro</SelectItem>
                      <SelectItem value="Roboto Mono">Roboto Mono</SelectItem>
                      <SelectItem value="Ubuntu Mono">Ubuntu Mono</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Font Sizes</CardTitle>
                <CardDescription>Adjust the typography scale</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(typography.fontSize).map(([size, value]) => (
                  <div key={size} className="space-y-2">
                    <Label className="flex justify-between">
                      <span className="capitalize">{size.replace('xl', 'XL')}</span>
                      <span className="text-xs text-muted-foreground">{value}</span>
                    </Label>
                    <Slider
                      value={[parseFloat(value)]}
                      onValueChange={([newValue]) =>
                        updateTypography({
                          fontSize: {
                            ...typography.fontSize,
                            [size]: `${newValue}rem`
                          }
                        })
                      }
                      min={0.5}
                      max={4}
                      step={0.125}
                      className="w-full"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Advanced Settings</CardTitle>
              <CardDescription>Fine-tune spacing, shadows, and animations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold">Border Radius</h3>
                  <div className="space-y-2">
                    <Label>Corner Roundness</Label>
                    <Slider
                      value={[parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--radius') || '0.75')]}
                      onValueChange={([value]) => {
                        document.documentElement.style.setProperty('--radius', `${value}rem`);
                      }}
                      min={0}
                      max={2}
                      step={0.125}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold">Widget Styling</h3>
                  <div className="space-y-2">
                    <Label>Widget Padding</Label>
                    <Slider
                      value={[parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--widget-padding') || '1.5')]}
                      onValueChange={([value]) => {
                        document.documentElement.style.setProperty('--widget-padding', `${value}rem`);
                      }}
                      min={0.5}
                      max={3}
                      step={0.25}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-4">Preview</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="dashboard-card p-4">
                    <h4 className="font-semibold text-primary mb-2">Sample Widget</h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      This is how your dashboard widgets will look with the current theme settings.
                    </p>
                    <div className="flex gap-2">
                      <Button size="sm">Primary</Button>
                      <Button size="sm" variant="secondary">Secondary</Button>
                    </div>
                  </div>

                  <div className="dashboard-card p-4">
                    <h4 className="font-semibold text-dashboard-success mb-2">Success State</h4>
                    <p className="text-sm text-muted-foreground">
                      Success messages and positive indicators will use this styling.
                    </p>
                  </div>

                  <div className="dashboard-card p-4">
                    <h4 className="font-semibold text-dashboard-warning mb-2">Warning State</h4>
                    <p className="text-sm text-muted-foreground">
                      Warning messages and caution indicators will use this styling.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}