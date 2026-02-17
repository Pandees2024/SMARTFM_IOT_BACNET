
export enum BACnetObjectType {
  ANALOG_INPUT = 'Analog Input',
  ANALOG_VALUE = 'Analog Value',
  BINARY_INPUT = 'Binary Input',
  BINARY_VALUE = 'Binary Value',
  MULTI_STATE_VALUE = 'Multi-state Value'
}

export interface BACnetMapping {
  device: string;
  objectName: string;
  objectType: BACnetObjectType;
  instance: number;
  unit: string;
}

export interface TelemetryPoint {
  timestamp: string;
  [key: string]: any;
}

export interface DeviceData {
  id: number;
  name: string;
  points: TelemetryPoint[];
}

export interface SimulationConfig {
  intervalMinutes: number;
  durationHours: number;
  includeAnomalies: boolean;
}
