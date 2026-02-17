
import { TelemetryPoint } from '../types';

export function generateSimulationData(): TelemetryPoint[] {
  const data: TelemetryPoint[] = [];
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  // Simulation Parameters
  const INTERVAL = 5; // minutes
  const STEPS = (24 * 60) / INTERVAL;

  // Track cumulative energy
  let totalEnergy = 12500.5;
  let hvacEnergy = 8200.2;
  let lightingEnergy = 2100.8;
  let plugEnergy = 2200.0;

  for (let i = 0; i <= STEPS; i++) {
    const timestamp = new Date(start.getTime() + i * INTERVAL * 60000);
    const hour = timestamp.getHours();
    const minute = timestamp.getMinutes();
    const decimalHour = hour + minute / 60;

    // 1. Weather Impact (Ambient Temp Simulation)
    // Ambient peaks at 3 PM (15:00)
    const ambientTemp = 20 + 10 * Math.sin((Math.PI * (decimalHour - 9)) / 12);
    
    // 2. Occupancy Patterns
    // Bimodal distribution: peaks at 10 AM and 3 PM
    let occupancyProfile = 0.05; // Base night occupancy
    if (decimalHour >= 7 && decimalHour <= 19) {
      occupancyProfile = 0.8 * Math.exp(-Math.pow(decimalHour - 10, 2) / 8) + 
                         0.7 * Math.exp(-Math.pow(decimalHour - 15, 2) / 10);
      occupancyProfile = Math.min(1.0, occupancyProfile);
    }
    const occupancyCount = Math.floor(occupancyProfile * 25); // Max 25 in meeting room
    const workspaceDensity = occupancyProfile * 85 + (Math.random() * 5); // 85% peak

    // 3. Device 1001: AHU Logic
    const fanStatus = decimalHour >= 6 && decimalHour <= 20 ? 1 : (Math.random() > 0.95 ? 1 : 0);
    const supplyTemp = fanStatus ? (12 + Math.random()) : (ambientTemp - 2);
    const returnTemp = fanStatus ? (22 + (occupancyProfile * 2)) : ambientTemp;
    const airflow = fanStatus ? (2500 + Math.random() * 200) : 0;
    
    // Efficiency Degradation Fault (Starts at 2 PM)
    let filterHealth = 98 - (i / STEPS) * 5;
    if (decimalHour >= 14) filterHealth -= 15 * Math.random(); // Simulated filter clogging

    // 4. Device 1002: Chiller Logic
    const chillerLoad = fanStatus ? (40 + (ambientTemp - 20) * 5 + occupancyProfile * 20) : 10;
    const powerCons = (chillerLoad / 100) * 450; // Max 450kW
    let efficiency = 0.65 + (chillerLoad > 80 ? 0.2 : 0); // kW/ton - higher is worse
    
    // Fault: Chiller Efficiency Anomaly at 4 PM
    if (decimalHour >= 16 && decimalHour <= 18) efficiency += 0.4;

    // 5. Device 1003: Meeting Room
    const coolingSetpoint = (decimalHour >= 8 && decimalHour <= 18) ? 22.0 : 25.0;
    let co2 = 400 + (occupancyCount * 45) + (Math.random() * 20);
    
    // Fault: CO2 Spike at 11 AM (Overcrowding)
    if (decimalHour >= 11 && decimalHour <= 12.5) co2 += 800;
    
    const roomTemp = coolingSetpoint + (Math.random() * 0.5);

    // 6. Device 1004: Workspace
    const noiseLevel = 35 + (occupancyProfile * 30) + (Math.random() * 5);
    const comfortIndex = 0.2 - (occupancyProfile * 0.4); // PMV Scale

    // 7. Device 1005: Energy Meter (Integration)
    const currentHvacKw = (powerCons / 12) + (fanStatus ? 15 : 2); // Sampled every 5 mins
    const currentLightKw = (decimalHour >= 8 && decimalHour <= 18) ? 12 : 1;
    const currentPlugKw = 8 + (occupancyProfile * 15);

    // Integration of kWh (Power * 5/60 hours)
    const stepHours = INTERVAL / 60;
    hvacEnergy += currentHvacKw * stepHours;
    lightingEnergy += currentLightKw * stepHours;
    plugEnergy += currentPlugKw * stepHours;
    totalEnergy = hvacEnergy + lightingEnergy + plugEnergy;

    data.push({
      timestamp: timestamp.toISOString(),
      // AHU 1001
      ahu_supply_temp: parseFloat(supplyTemp.toFixed(2)),
      ahu_return_temp: parseFloat(returnTemp.toFixed(2)),
      ahu_fan_status: fanStatus,
      ahu_airflow: Math.round(airflow),
      ahu_filter_health: parseFloat(filterHealth.toFixed(1)),
      ahu_energy_kw: parseFloat((currentHvacKw * 0.2).toFixed(2)),
      // Chiller 1002
      chiller_supply_temp: 6.5 + Math.random() * 0.5,
      chiller_return_temp: 11.5 + (chillerLoad / 20),
      chiller_compressor_status: chillerLoad > 15 ? 1 : 0,
      chiller_load_pct: parseFloat(chillerLoad.toFixed(1)),
      chiller_efficiency: parseFloat(efficiency.toFixed(2)),
      chiller_power_kw: parseFloat(powerCons.toFixed(2)),
      // Room 1003
      room_temp: parseFloat(roomTemp.toFixed(2)),
      room_humidity: 45 + Math.random() * 10,
      room_co2: Math.round(co2),
      room_occupancy: occupancyCount,
      room_lighting: decimalHour >= 8 && decimalHour <= 18 ? 1 : 0,
      room_setpoint: coolingSetpoint,
      // Workspace 1004
      ws_occupancy_density: parseFloat(workspaceDensity.toFixed(1)),
      ws_utilization: parseFloat((workspaceDensity * 0.9).toFixed(1)),
      ws_lighting_level: decimalHour >= 8 && decimalHour <= 18 ? 80 : 10,
      ws_noise_db: parseFloat(noiseLevel.toFixed(1)),
      ws_comfort_pmv: parseFloat(comfortIndex.toFixed(2)),
      // Meter 1005
      meter_total_kwh: parseFloat(totalEnergy.toFixed(2)),
      meter_hvac_kwh: parseFloat(hvacEnergy.toFixed(2)),
      meter_light_kwh: parseFloat(lightingEnergy.toFixed(2)),
      meter_plug_kwh: parseFloat(plugEnergy.toFixed(2)),
    });
  }

  return data;
}
