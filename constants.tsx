
import { BACnetObjectType, BACnetMapping } from './types';

export const BACNET_MAPPINGS: BACnetMapping[] = [
  // Device 1001: AHU
  { device: '1001', objectName: 'Supply Air Temp', objectType: BACnetObjectType.ANALOG_INPUT, instance: 0, unit: '°C' },
  { device: '1001', objectName: 'Return Air Temp', objectType: BACnetObjectType.ANALOG_INPUT, instance: 1, unit: '°C' },
  { device: '1001', objectName: 'Fan Status', objectType: BACnetObjectType.BINARY_INPUT, instance: 0, unit: 'ON/OFF' },
  { device: '1001', objectName: 'Airflow', objectType: BACnetObjectType.ANALOG_INPUT, instance: 2, unit: 'CFM' },
  { device: '1001', objectName: 'Filter Health', objectType: BACnetObjectType.ANALOG_INPUT, instance: 3, unit: '%' },
  { device: '1001', objectName: 'Energy Consumption', objectType: BACnetObjectType.ANALOG_INPUT, instance: 4, unit: 'kW' },

  // Device 1002: Chiller
  { device: '1002', objectName: 'CHW Supply Temp', objectType: BACnetObjectType.ANALOG_INPUT, instance: 0, unit: '°C' },
  { device: '1002', objectName: 'CHW Return Temp', objectType: BACnetObjectType.ANALOG_INPUT, instance: 1, unit: '°C' },
  { device: '1002', objectName: 'Compressor Status', objectType: BACnetObjectType.BINARY_VALUE, instance: 0, unit: 'ON/OFF' },
  { device: '1002', objectName: 'Load Percentage', objectType: BACnetObjectType.ANALOG_VALUE, instance: 0, unit: '%' },
  { device: '1002', objectName: 'Efficiency', objectType: BACnetObjectType.ANALOG_VALUE, instance: 1, unit: 'kW/ton' },
  { device: '1002', objectName: 'Power Consumption', objectType: BACnetObjectType.ANALOG_INPUT, instance: 2, unit: 'kW' },

  // Device 1003: Meeting Room
  { device: '1003', objectName: 'Room Temp', objectType: BACnetObjectType.ANALOG_INPUT, instance: 0, unit: '°C' },
  { device: '1003', objectName: 'Humidity', objectType: BACnetObjectType.ANALOG_INPUT, instance: 1, unit: '%' },
  { device: '1003', objectName: 'CO2 Level', objectType: BACnetObjectType.ANALOG_INPUT, instance: 2, unit: 'ppm' },
  { device: '1003', objectName: 'Occupancy Count', objectType: BACnetObjectType.ANALOG_VALUE, instance: 0, unit: 'Count' },
  { device: '1003', objectName: 'Lighting Status', objectType: BACnetObjectType.BINARY_VALUE, instance: 0, unit: 'ON/OFF' },
  { device: '1003', objectName: 'Cooling Setpoint', objectType: BACnetObjectType.ANALOG_VALUE, instance: 1, unit: '°C' },

  // Device 1004: Workspace
  { device: '1004', objectName: 'Occupancy Density', objectType: BACnetObjectType.ANALOG_INPUT, instance: 0, unit: '%' },
  { device: '1004', objectName: 'Desk Utilization', objectType: BACnetObjectType.ANALOG_INPUT, instance: 1, unit: '%' },
  { device: '1004', objectName: 'Lighting Level', objectType: BACnetObjectType.ANALOG_INPUT, instance: 2, unit: '%' },
  { device: '1004', objectName: 'Noise Level', objectType: BACnetObjectType.ANALOG_INPUT, instance: 3, unit: 'dB' },
  { device: '1004', objectName: 'Thermal Comfort Index', objectType: BACnetObjectType.ANALOG_INPUT, instance: 4, unit: 'PMV' },

  // Device 1005: Energy Meter
  { device: '1005', objectName: 'Total Energy', objectType: BACnetObjectType.ANALOG_INPUT, instance: 0, unit: 'kWh' },
  { device: '1005', objectName: 'HVAC Energy', objectType: BACnetObjectType.ANALOG_INPUT, instance: 1, unit: 'kWh' },
  { device: '1005', objectName: 'Lighting Energy', objectType: BACnetObjectType.ANALOG_INPUT, instance: 2, unit: 'kWh' },
  { device: '1005', objectName: 'Plug Load Energy', objectType: BACnetObjectType.ANALOG_INPUT, instance: 3, unit: 'kWh' },
];
