
import React, { useState, useMemo, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area, BarChart, Bar
} from 'recharts';
import { 
  Activity, Database, AlertTriangle, Zap, Users, Wind, 
  Settings, Download, Play, RefreshCcw, LayoutDashboard, FileText, Cpu
} from 'lucide-react';
import { generateSimulationData } from './services/dataGenerator';
import { getBuildingInsights } from './services/geminiService';
import { BACNET_MAPPINGS } from './constants';
import { TelemetryPoint } from './types';

const App: React.FC = () => {
  const [data, setData] = useState<TelemetryPoint[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [insights, setInsights] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'bacnet' | 'raw'>('dashboard');
  const [selectedDevice, setSelectedDevice] = useState('ahu');

  const handleGenerate = () => {
    setIsGenerating(true);
    // Simulate processing delay
    setTimeout(() => {
      const newData = generateSimulationData();
      setData(newData);
      setIsGenerating(false);
      setInsights(null); // Reset insights for new data
    }, 800);
  };

  const handleAnalyze = async () => {
    if (data.length === 0) return;
    setIsGenerating(true);
    try {
      const summary = `
        AHU Filter Health dropped to: ${data[data.length-1].ahu_filter_health}%
        Chiller Peak Load: ${Math.max(...data.map(d => d.chiller_load_pct))}%
        Chiller Max Efficiency: ${Math.max(...data.map(d => d.chiller_efficiency))} kW/ton
        Max CO2 in Meeting Room: ${Math.max(...data.map(d => d.room_co2))} ppm
        Total Building Energy: ${data[data.length-1].meter_total_kwh} kWh
      `;
      const result = await getBuildingInsights(summary);
      setInsights(result);
    } catch (error) {
      console.error("AI Insight failed", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadCSV = () => {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => Object.values(row).join(','));
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "building_telemetry_sim.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadJSON = () => {
    if (data.length === 0) return;
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
    const link = document.createElement("a");
    link.setAttribute("href", jsonString);
    link.setAttribute("download", "building_telemetry_sim.json");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatTime = (iso: string) => {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-500/20">
              <Database className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">BACnet Simulator</h1>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">Smart Building AI Dataset Generator</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <button 
              onClick={handleGenerate}
              disabled={isGenerating}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-sm font-medium rounded-md transition-all border border-slate-700"
            >
              <RefreshCcw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              Reset Simulation
            </button>
            <button 
              onClick={handleAnalyze}
              disabled={data.length === 0 || isGenerating}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-sm font-medium rounded-md transition-all shadow-lg shadow-blue-900/20"
            >
              <Cpu className="w-4 h-4" />
              AI Insights
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 lg:p-6 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex gap-2 p-1 bg-slate-900 border border-slate-800 rounded-xl w-fit">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${activeTab === 'dashboard' ? 'bg-slate-800 text-blue-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <LayoutDashboard className="w-4 h-4" /> Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('bacnet')}
            className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${activeTab === 'bacnet' ? 'bg-slate-800 text-blue-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Settings className="w-4 h-4" /> BACnet Objects
          </button>
          <button 
            onClick={() => setActiveTab('raw')}
            className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${activeTab === 'raw' ? 'bg-slate-800 text-blue-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <FileText className="w-4 h-4" /> Raw JSON/CSV
          </button>
        </div>

        {data.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 bg-slate-900/40 border border-dashed border-slate-800 rounded-3xl text-center space-y-4">
            <div className="bg-slate-800 p-6 rounded-full">
              <Play className="w-12 h-12 text-slate-500 ml-1" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">No Simulation Data Loaded</h2>
              <p className="text-slate-400 max-w-sm mx-auto mt-2">Initialize the building physics engine to generate 24 hours of BACnet telemetry.</p>
            </div>
            <button 
              onClick={handleGenerate}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-bold shadow-xl shadow-blue-500/20 transition-all hover:scale-105 active:scale-95"
            >
              Run Full 24h Simulation
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Insights Panel */}
                <div className="lg:col-span-1 space-y-6">
                  <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                    <div className="p-4 border-b border-slate-800 bg-slate-800/50 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                      <h3 className="font-semibold text-white">AI Diagnostics</h3>
                    </div>
                    <div className="p-4 space-y-4">
                      {insights ? (
                        <>
                          <div className="space-y-2">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Maintenance</span>
                            {insights.maintenance.map((m: string, i: number) => (
                              <div key={i} className="text-sm text-slate-300 flex items-start gap-2 bg-slate-800/50 p-2 rounded-lg border-l-2 border-amber-500">
                                <span className="text-amber-500">•</span> {m}
                              </div>
                            ))}
                          </div>
                          <div className="space-y-2">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Efficiency</span>
                            {insights.energy.map((e: string, i: number) => (
                              <div key={i} className="text-sm text-slate-300 flex items-start gap-2 bg-slate-800/50 p-2 rounded-lg border-l-2 border-green-500">
                                <span className="text-green-500">•</span> {e}
                              </div>
                            ))}
                          </div>
                        </>
                      ) : (
                        <p className="text-sm text-slate-500 italic">Click "AI Insights" to analyze building health.</p>
                      )}
                    </div>
                  </section>

                  {/* Quick Stats */}
                  <div className="grid grid-cols-1 gap-4">
                    <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                      <div className="flex items-center justify-between mb-2">
                        <Users className="w-4 h-4 text-blue-400" />
                        <span className="text-xs font-medium text-slate-500">Peak Occupancy</span>
                      </div>
                      <div className="text-2xl font-bold text-white">
                        {Math.max(...data.map(d => d.room_occupancy))} PAX
                      </div>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                      <div className="flex items-center justify-between mb-2">
                        <Zap className="w-4 h-4 text-amber-400" />
                        <span className="text-xs font-medium text-slate-500">Energy Consumption</span>
                      </div>
                      <div className="text-2xl font-bold text-white">
                        {data[data.length-1].meter_total_kwh.toFixed(1)} kWh
                      </div>
                    </div>
                  </div>
                </div>

                {/* Main Charts Area */}
                <div className="lg:col-span-3 space-y-6">
                  {/* Tabs for different categories */}
                  <div className="flex gap-4 border-b border-slate-800">
                    {['ahu', 'chiller', 'room', 'energy'].map(cat => (
                      <button 
                        key={cat}
                        onClick={() => setSelectedDevice(cat)}
                        className={`pb-3 px-1 text-sm font-semibold transition-all capitalize ${selectedDevice === cat ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-500 hover:text-slate-300'}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Dynamic Charts based on category */}
                  <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl min-h-[500px]">
                    {selectedDevice === 'ahu' && (
                      <div className="space-y-8">
                        <div className="h-[250px] w-full">
                          <h4 className="text-sm font-medium text-slate-400 mb-4 flex items-center gap-2">
                            <Wind className="w-4 h-4" /> AHU Temperatures (°C)
                          </h4>
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                              <XAxis dataKey="timestamp" tickFormatter={formatTime} stroke="#475569" fontSize={10} />
                              <YAxis stroke="#475569" fontSize={10} />
                              <Tooltip contentStyle={{backgroundColor: '#0f172a', border: '1px solid #1e293b'}} />
                              <Legend />
                              <Line type="monotone" dataKey="ahu_supply_temp" name="Supply Temp" stroke="#3b82f6" strokeWidth={2} dot={false} />
                              <Line type="monotone" dataKey="ahu_return_temp" name="Return Temp" stroke="#ef4444" strokeWidth={2} dot={false} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="h-[200px] w-full">
                          <h4 className="text-sm font-medium text-slate-400 mb-4">Filter Health Index (%)</h4>
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data}>
                              <defs>
                                <linearGradient id="colorFilter" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                </linearGradient>
                              </defs>
                              <XAxis dataKey="timestamp" tickFormatter={formatTime} stroke="#475569" fontSize={10} />
                              <YAxis domain={[0, 100]} stroke="#475569" fontSize={10} />
                              <Tooltip />
                              <Area type="monotone" dataKey="ahu_filter_health" stroke="#10b981" fillOpacity={1} fill="url(#colorFilter)" />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}

                    {selectedDevice === 'chiller' && (
                      <div className="space-y-8">
                        <div className="h-[250px] w-full">
                          <h4 className="text-sm font-medium text-slate-400 mb-4">Plant Efficiency (kW/ton)</h4>
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                              <XAxis dataKey="timestamp" tickFormatter={formatTime} stroke="#475569" fontSize={10} />
                              <YAxis stroke="#475569" fontSize={10} />
                              <Tooltip contentStyle={{backgroundColor: '#0f172a', border: '1px solid #1e293b'}} />
                              <Line type="step" dataKey="chiller_efficiency" name="Plant Efficiency" stroke="#f59e0b" strokeWidth={2} dot={false} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="h-[200px] w-full">
                          <h4 className="text-sm font-medium text-slate-400 mb-4">Chiller Power Consumption (kW)</h4>
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data}>
                              <XAxis dataKey="timestamp" tickFormatter={formatTime} stroke="#475569" fontSize={10} />
                              <YAxis stroke="#475569" fontSize={10} />
                              <Tooltip />
                              <Area type="monotone" dataKey="chiller_power_kw" stroke="#6366f1" fill="#6366f1" fillOpacity={0.1} />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}

                    {selectedDevice === 'room' && (
                      <div className="space-y-8">
                        <div className="h-[250px] w-full">
                          <h4 className="text-sm font-medium text-slate-400 mb-4">Indoor Air Quality (CO2 ppm)</h4>
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                              <XAxis dataKey="timestamp" tickFormatter={formatTime} stroke="#475569" fontSize={10} />
                              <YAxis stroke="#475569" fontSize={10} />
                              <Tooltip contentStyle={{backgroundColor: '#0f172a', border: '1px solid #1e293b'}} />
                              <Line type="monotone" dataKey="room_co2" name="CO2 Level" stroke="#10b981" strokeWidth={2} dot={false} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="h-[200px] w-full">
                          <h4 className="text-sm font-medium text-slate-400 mb-4">Occupancy Trends</h4>
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data}>
                              <XAxis dataKey="timestamp" tickFormatter={formatTime} stroke="#475569" fontSize={10} />
                              <YAxis stroke="#475569" fontSize={10} />
                              <Tooltip />
                              <Bar dataKey="room_occupancy" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}

                    {selectedDevice === 'energy' && (
                      <div className="space-y-8">
                        <div className="h-[350px] w-full">
                          <h4 className="text-sm font-medium text-slate-400 mb-4">Energy Distribution (Stacked kWh)</h4>
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                              <XAxis dataKey="timestamp" tickFormatter={formatTime} stroke="#475569" fontSize={10} />
                              <YAxis stroke="#475569" fontSize={10} />
                              <Tooltip contentStyle={{backgroundColor: '#0f172a'}} />
                              <Legend />
                              <Area type="monotone" stackId="1" dataKey="meter_hvac_kwh" name="HVAC" stroke="#ef4444" fill="#ef4444" fillOpacity={0.4} />
                              <Area type="monotone" stackId="1" dataKey="meter_light_kwh" name="Lighting" stroke="#eab308" fill="#eab308" fillOpacity={0.4} />
                              <Area type="monotone" stackId="1" dataKey="meter_plug_kwh" name="Plug Load" stroke="#10b981" fill="#10b981" fillOpacity={0.4} />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'bacnet' && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
                <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                  <div>
                    <h2 className="text-lg font-bold text-white">BACnet Protocol Mapping</h2>
                    <p className="text-sm text-slate-400">Object Type, Instance, and Live Present Values</p>
                  </div>
                  <div className="text-xs font-mono bg-slate-800 px-3 py-1 rounded text-slate-400">
                    Protocol: ASHRAE 135-2020
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-800/50 text-slate-500 uppercase text-[10px] font-bold tracking-widest">
                      <tr>
                        <th className="px-6 py-3">Device ID</th>
                        <th className="px-6 py-3">Object Name</th>
                        <th className="px-6 py-3">Type</th>
                        <th className="px-6 py-3 text-center">Instance</th>
                        <th className="px-6 py-3 text-right">Present Value</th>
                        <th className="px-6 py-3">Unit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 font-mono text-sm">
                      {BACNET_MAPPINGS.map((m, i) => {
                        // Map human field names back from simulator state
                        const fieldMap: any = {
                          'Supply Air Temp': 'ahu_supply_temp',
                          'Return Air Temp': 'ahu_return_temp',
                          'Fan Status': 'ahu_fan_status',
                          'Airflow': 'ahu_airflow',
                          'Filter Health': 'ahu_filter_health',
                          'Energy Consumption': 'ahu_energy_kw',
                          'CHW Supply Temp': 'chiller_supply_temp',
                          'CHW Return Temp': 'chiller_return_temp',
                          'Compressor Status': 'chiller_compressor_status',
                          'Load Percentage': 'chiller_load_pct',
                          'Efficiency': 'chiller_efficiency',
                          'Power Consumption': 'chiller_power_kw',
                          'Room Temp': 'room_temp',
                          'Humidity': 'room_humidity',
                          'CO2 Level': 'room_co2',
                          'Occupancy Count': 'room_occupancy',
                          'Lighting Status': 'room_lighting',
                          'Cooling Setpoint': 'room_setpoint',
                          'Occupancy Density': 'ws_occupancy_density',
                          'Desk Utilization': 'ws_utilization',
                          'Lighting Level': 'ws_lighting_level',
                          'Noise Level': 'ws_noise_db',
                          'Thermal Comfort Index': 'ws_comfort_pmv',
                          'Total Energy': 'meter_total_kwh',
                          'HVAC Energy': 'meter_hvac_kwh',
                          'Lighting Energy': 'meter_light_kwh',
                          'Plug Load Energy': 'meter_plug_kwh'
                        };
                        const liveVal = data[data.length - 1][fieldMap[m.objectName]];
                        return (
                          <tr key={i} className="hover:bg-slate-800/30 transition-colors">
                            <td className="px-6 py-4 text-slate-300">{m.device}</td>
                            <td className="px-6 py-4 text-blue-400 font-medium">{m.objectName}</td>
                            <td className="px-6 py-4 text-slate-500">{m.objectType}</td>
                            <td className="px-6 py-4 text-center text-slate-400">{m.instance}</td>
                            <td className="px-6 py-4 text-right text-emerald-400 font-bold">{liveVal}</td>
                            <td className="px-6 py-4 text-slate-500 text-xs">{m.unit}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'raw' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white">Export Dataset</h3>
                    <div className="flex gap-2">
                      <button onClick={downloadCSV} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 flex items-center gap-2 text-xs">
                        <Download className="w-3 h-3" /> CSV
                      </button>
                      <button onClick={downloadJSON} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 flex items-center gap-2 text-xs">
                        <Download className="w-3 h-3" /> JSON
                      </button>
                    </div>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 h-[400px] overflow-auto font-mono text-[10px] text-slate-400 scrollbar-hide">
                    <pre>{JSON.stringify(data.slice(0, 10), null, 2)}</pre>
                    <div className="mt-4 p-4 bg-slate-900 rounded-lg text-center italic">
                      ...Showing first 10 records. Export for full {data.length} records.
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                  <h3 className="font-bold text-white mb-4">Building Physics Explanation</h3>
                  <div className="space-y-4 text-slate-400 text-sm leading-relaxed">
                    <p>
                      This synthetic dataset models the thermal inertia and mechanical response of a typical commercial high-rise. Key physics implemented:
                    </p>
                    <ul className="list-disc pl-5 space-y-2">
                      <li><strong className="text-slate-200">Diurnal Thermal Cycling:</strong> Ambient temperatures follow a sinusoidal curve, impacting the Chiller's cooling load and coefficient of performance (COP).</li>
                      <li><strong className="text-slate-200">Affinity Laws:</strong> Fan energy scales non-linearly with airflow demand, simulating VFD-controlled motors.</li>
                      <li><strong className="text-slate-200">Human Metabolic Load:</strong> CO2 levels and sensible heat gains are dynamically coupled with occupancy schedules (9 AM – 6 PM workday peak).</li>
                      <li><strong className="text-slate-200">Energy Conservation:</strong> The energy meter tracks the integrated power consumption of all sub-systems, providing a realistic 24-hour baseline.</li>
                      <li><strong className="text-slate-200">Fault Injection:</strong> Simulated anomalies like CO2 overcrowding spikes and efficiency degradation allow for stress-testing AI-driven predictive maintenance models.</li>
                    </ul>
                    <div className="mt-6 p-4 bg-blue-900/10 border border-blue-900/30 rounded-xl">
                      <p className="text-blue-400 font-medium">Suitable for training IWMS, FMS, and energy forecasting neural networks.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-slate-900 bg-slate-950 p-6 text-center">
        <p className="text-slate-500 text-xs">
          Built for Smart Building Engineers. Data adheres to ASHRAE Standards. Generated via Google Gemini API.
        </p>
      </footer>
    </div>
  );
};

export default App;
