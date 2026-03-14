// Matches status-go JSON output
export interface MetricsSnapshot {
  collected_at: string;
  host: string;
  platform: string;
  uptime: string;
  procs: number;
  hardware: HardwareInfo;
  health_score: number;
  health_score_msg: string;
  cpu: CpuMetrics;
  gpu: GpuMetrics[];
  memory: MemoryMetrics;
  disks: DiskMetrics[];
  disk_io: DiskIO;
  network: NetworkInterface[];
  network_history: NetworkHistory;
  proxy: ProxyInfo;
  batteries: BatteryMetrics[];
  thermal: ThermalMetrics;
  sensors: SensorInfo[];
  bluetooth: BluetoothDevice[];
  top_processes: ProcessInfo[];
}

export interface HardwareInfo {
  model: string;
  cpu_model: string;
  total_ram: string;
  disk_size: string;
  os_version: string;
  refresh_rate: string;
}

export interface CpuMetrics {
  usage: number;
  per_core: number[] | null;
  per_core_estimated: boolean;
  load1: number;
  load5: number;
  load15: number;
  core_count: number;
  logical_cpu: number;
  p_core_count: number;
  e_core_count: number;
}

export interface GpuMetrics {
  name: string;
  usage: number;
  memory_used: number;
  memory_total: number;
  core_count: number;
  note: string;
}

export interface MemoryMetrics {
  used: number;
  total: number;
  used_percent: number;
  swap_used: number;
  swap_total: number;
  cached: number;
  pressure: "normal" | "warn" | "critical";
}

export interface DiskMetrics {
  mount: string;
  device: string;
  used: number;
  total: number;
  used_percent: number;
  fstype: string;
  external: boolean;
}

export interface DiskIO {
  read_rate: number;
  write_rate: number;
}

export interface NetworkInterface {
  name: string;
  rx_rate_mbs: number;
  tx_rate_mbs: number;
  ip: string;
}

export interface NetworkHistory {
  rx_history: number[];
  tx_history: number[];
}

export interface ProxyInfo {
  enabled: boolean;
  type: string;
  host: string;
}

export interface BatteryMetrics {
  percent: number;
  status: string;
  time_left: string;
  health: string;
  cycle_count: number;
  capacity: number;
}

export interface ThermalMetrics {
  cpu_temp: number;
  gpu_temp: number;
  fan_speed: number;
  fan_count: number;
  system_power: number;
  adapter_power: number;
  battery_power: number;
}

export interface SensorInfo {
  label: string;
  value: number;
  unit: string;
  note: string;
}

export interface BluetoothDevice {
  name: string;
  connected: boolean;
  battery: string;
}

export interface ProcessInfo {
  name: string;
  cpu: number;
  memory: number;
}

// Matches analyze-go JSON output
export interface AnalyzeResult {
  path: string;
  entries: AnalyzeEntry[];
  total_size: number;
  total_files: number;
}

export interface AnalyzeEntry {
  name: string;
  path: string;
  size: number;
  is_dir: boolean;
}

// Clean results (parsed from text by Rust)
export interface CleanResult {
  categories: CleanCategory[];
  total_size: number;
  total_items: number;
}

export interface CleanCategory {
  name: string;
  size: number;
  items: CleanItem[];
}

export interface CleanItem {
  path: string;
  size: number;
  description: string;
}

// Optimize results
export interface OptimizeResult {
  items: OptimizeItem[];
  summary: string;
}

export interface OptimizeItem {
  id: string;
  name: string;
  description: string;
  status: "ok" | "warning" | "critical";
  is_safe: boolean;
}

// Uninstall types
export interface UninstallApp {
  name: string;
  path: string;
  size: number;
  version: string;
  icon: string;
  remnants: AppRemnant[];
}

export interface AppRemnant {
  path: string;
  size: number;
  category: string;
}

// Purge types
export interface PurgeProject {
  name: string;
  path: string;
  artifact_type: string;
  size: number;
  last_modified: string;
}

// Installer types
export interface InstallerResult {
  files: InstallerFile[];
  total_size: number;
}

export interface InstallerFile {
  name: string;
  path: string;
  size: number;
  file_type: string;
}

// Process manager
export interface ProcessEntry {
  pid: number;
  ppid: number;
  user: string;
  cpu: number;
  mem: number;
  rss: number; // KB
  name: string;
}
