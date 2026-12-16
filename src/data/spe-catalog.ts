export type ProductReview = {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
};

export type SpeProduct = {
  id: string;
  slug: string;
  sku: string;
  model: string;
  title: string;
  category: string;
  priceINR: number;
  originalPriceINR: number;
  discountPercent: number;
  inStock: boolean;
  moq: string;
  importDays: string;
  image: string;
  gallery: string[];
  showcaseImages: string[];
  videos: string[];
  description: string;
  features: string[];
  specs: Record<string, string>;
  reviews?: ProductReview[];
};

export const SPE_CATEGORIES = [
  'All Categories',
  'Electronics & Development Boards',
  'Camera & 3D Scanners',
  'Smart Gadgets, AR & VR',
  'Media Players & Streaming Devices',
  'EEG & Brain Sensing Devices',
  'Computer Hardware & Accessories',
  'Safety & Industrial Products',
  'Other Main Products',
] as const;

export function toProductSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const UNIQUE_IMAGES = [
  'https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?w=1200',
  'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=1200',
  'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200',
  'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?w=1200',
  'https://images.unsplash.com/photo-1597852074816-d933c7d2b988?w=1200',
  'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=1200',
  'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=1200',
  'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200',
  'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=1200',
  'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=1200',
  'https://images.unsplash.com/photo-1544652478-6653e09f18a2?w=1200',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200',
  'https://images.unsplash.com/photo-1558089687-f282ffcbc126?w=1200',
  'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=1200',
  'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=1200',
  'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=1200',
  'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=1200',
  'https://images.unsplash.com/photo-1565043666747-69f6646db940?w=1200',
  'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=1200',
  'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=1200',
  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1200',
  'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=1200',
  'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=1200',
  'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=1200',
];

export function getDistinctImage(index: number, customUrl?: string): string {
  if (customUrl && customUrl.trim()) return customUrl.trim();
  return UNIQUE_IMAGES[index % UNIQUE_IMAGES.length];
}

type RawItem = [
  string,
  string,
  string,
  number,
  number,
  string,
  string[],
  Record<string, string>,
  boolean?
];

const RAW_CATALOG: RawItem[] = [
  [
    'Microsoft HoloLens 2 Development Edition',
    'HoloLens 2 Dev',
    'Smart Gadgets, AR & VR',
    399999,
    499999,
    'HoloLens 2 Development Edition is a self-contained mixed reality headset designed for immersion, spatial computing, eye/hand tracking, and enterprise/developer workflows.',
    [
      'See-through holographic waveguide lenses',
      'Two-handed articulated hand & real-time eye tracking',
      'Spatial audio & mixed reality photo/video capture',
    ],
    {
      Display:
        'Optics: See-through holographic lenses (waveguides)\nResolution: 2k 3:2 light engines\nHolographic density: >2.5k radiants\nEye-based rendering: Display optimization for 3D eye position',
      Sensors:
        'Head tracking: 4 visible light cameras\nEye tracking: 2 IR cameras\nDepth: 1-MP Time-of-Flight (ToF) depth sensor\nIMU: Accelerometer, gyroscope, magnetometer',
      'Audio and speech':
        'Microphone array: 5 channels\nSpeakers: Built-in spatial sound',
      'Human understanding':
        'Hand tracking: Two-handed articulated model, direct manipulation\nEye tracking: Real-time tracking\nVoice: Command and control on-device',
      'Environment understanding':
        '6DoF tracking: World-scale positional tracking\nSpatial Mapping: Real-time environment mesh',
      'Compute and connectivity':
        'SoC: Qualcomm Snapdragon 850 Compute Platform\nMemory: 4-GB LPDDR4x\nStorage: 64-GB UFS 2.1\nWi-Fi: Wi-Fi 5 • Bluetooth: 5 • USB Type-C',
    },
  ],
  [
    'NVIDIA Jetson Orin Nano Super Developer Kit',
    'ORIN-NANO-SUPER',
    'Electronics & Development Boards',
    36900,
    42000,
    'Compact generative AI & robotics developer kit delivering high AI TOPS performance for edge vision and autonomous systems.',
    ['Supports vision transformers & LLMs', 'Multiple CSI camera & USB 3.2 ports', 'Compact thermal-ready enclosure'],
    {
      Compute: 'NVIDIA Ampere GPU + ARM Cortex-A78AE',
      Interfaces: 'CSI camera connectors, USB 3.2, M.2 slots, GbE',
      UseCase: 'Robotics, Vision AI & Autonomous Systems',
    },
  ],
  [
    'Google Coral Dev Board',
    'G950-01455-01',
    'Electronics & Development Boards',
    24500,
    28500,
    'Edge TPU AI development board with removable system-on-module for fast local machine learning inference.',
    ['On-board Edge TPU coprocessor', 'Linux Debian support', 'Wi-Fi, Bluetooth & Gigabit Ethernet'],
    { Processor: 'Quad Cortex-A53 + Edge TPU', Memory: '1GB LPDDR4', Connectivity: 'Wi-Fi / BT / GbE' },
  ],
  [
    'NVIDIA Jetson Xavier NX Module 8GB',
    'XAVIER-NX-8GB',
    'Electronics & Development Boards',
    54000,
    61000,
    'High-density industrial AI module built for multi-stream sensor fusion, drones, and smart inspection hardware.',
    ['Low-power industrial form factor', 'Multi-camera HD/4K processing', '260-pin SO-DIMM connector'],
    { Memory: '8GB LPDDR4x', FormFactor: '260-pin SO-DIMM', Grade: 'Edge / Industrial' },
  ],
  [
    'Raspberry Pi Compute Module 4',
    'CM4',
    'Electronics & Development Boards',
    9800,
    11500,
    'Modular compute platform designed for custom carrier boards, industrial controllers, and embedded kiosks.',
    ['Compact board-to-board connectors', 'Dual HDMI & PCIe lane options', 'Ideal for custom OEM hardware'],
    { Core: 'Quad-core Cortex-A72', Bus: 'PCIe / CSI / DSI', Deployment: 'OEM Embedded' },
  ],
  [
    'Intel Neural Compute Stick 2',
    'NCSM2485.DK',
    'Electronics & Development Boards',
    16500,
    19000,
    'USB-based neural network inference stick for rapid prototyping of computer vision models on existing hosts.',
    ['Plug-and-play USB 3.0 stick', 'OpenVINO toolkit compatible', 'Low power draw for prototypes'],
    { Interface: 'USB 3.0 Type-A', Toolkit: 'OpenVINO', Mode: 'Edge Inference' },
  ],
  [
    'FLIR Lepton 2.5 Thermal Module',
    'Lepton 2.5',
    'Electronics & Development Boards',
    28900,
    33000,
    'Miniature long-wave infrared (LWIR) radiometric thermal camera core for thermal imaging and temperature sensing.',
    ['Radiometric spotmeter output', 'Ultra-compact thermal core', 'SPI / I2C interface support'],
    { Sensor: 'LWIR Microbolometer', Output: 'Radiometric Thermal', Interface: 'SPI / I2C' },
  ],
  [
    'Livox Mid-360 LiDAR',
    'MID-360',
    'Electronics & Development Boards',
    145000,
    165000,
    'High-performance 360° omnidirectional LiDAR sensor engineered for autonomous mobile robots, SLAM mapping, and 3D perception.',
    ['360° horizontal x 59° vertical FOV', 'Built-in IMU for accurate SLAM', 'IP67 rugged housing'],
    { FOV: '360° x 59°', Protection: 'IP67', Application: 'AMR / SLAM / 3D Mapping' },
  ],
  [
    'iTecky RTL-SDR 865 MHz RAK SDR Kit',
    'RTL-SDR-865',
    'Electronics & Development Boards',
    14200,
    16500,
    'Software-defined radio kit tuned for 865 MHz RF analysis, spectrum monitoring, and wireless research.',
    ['RF spectrum capture & analysis', 'Lab & field testing ready', 'Compact hardware bundle'],
    { Band: '865 MHz', Type: 'SDR Kit', Application: 'RF & Wireless Lab' },
  ],
  [
    'iTecky Arduino Uno 868MHz 5dBi RF Kit',
    'Arduino Uno',
    'Electronics & Development Boards',
    8500,
    10200,
    'Microcontroller and 868 MHz RF communication kit with 5dBi antenna for telemetry and sensor link experiments.',
    ['Includes 5dBi high-gain antenna', 'Easy breadboard & shield wiring', 'Ideal for IoT & RF testing'],
    { Frequency: '868 MHz', AntennaGain: '5dBi', Platform: 'Arduino Compatible' },
  ],
  [
    'Bluetooth Profile Tuning Suite',
    'PTS',
    'Electronics & Development Boards',
    32000,
    37500,
    'Protocol verification and Bluetooth profile testing hardware/software suite for wireless product engineering.',
    ['Bluetooth protocol & profile validation', 'Engineering QA & compliance testing', 'Repeatable test workflows'],
    { Standard: 'Bluetooth Profiles', Category: 'Wireless QA', UseCase: 'R&D & Compliance' },
  ],
  [
    'Intel RealSense LiDAR Camera',
    'L515',
    'Camera & 3D Scanners',
    64000,
    72000,
    'Solid-state LiDAR depth camera providing high-accuracy indoor 3D point clouds and spatial depth sensing.',
    ['High-precision indoor depth capture', 'Compact metal body', 'SDK support for C++, Python & ROS'],
    { Technology: 'Solid-State LiDAR', Output: 'RGB + Depth Point Cloud', SDK: 'RealSense SDK 2.0' },
  ],
  [
    'Afinia EinScan H 3D Scanner',
    'EinScan H',
    'Camera & 3D Scanners',
    485000,
    540000,
    'Hybrid LED and infrared 3D scanner combining structured light and safe IR for wide object and human scanning.',
    ['Dual LED + Infrared light source', 'Full-color texture capture', 'Fast handheld scanning workflow'],
    { LightSource: 'LED + Infrared', Texture: 'Full Color', Mode: 'Handheld 3D' },
  ],
  [
    'Afinia EinScan HX 3D Scanner',
    'EinScan HX',
    'Camera & 3D Scanners',
    890000,
    980000,
    'Metrological blue laser and LED hybrid 3D scanner built for reverse engineering, inspection, and industrial CAD.',
    ['Blue laser + LED dual mode', 'High-detail surface capture', 'CAD-ready mesh output'],
    { LightSource: 'Blue Laser + LED', Workflow: 'Reverse Engineering', Output: 'STL / OBJ / PLY' },
  ],
  [
    'Afinia EinScan Pro 2X 2020',
    'Pro 2X 2020',
    'Camera & 3D Scanners',
    560000,
    625000,
    'Versatile multi-mode 3D scanner supporting handheld rapid scan, handheld HD scan, and fixed tripod scanning.',
    ['Multi-scan mode flexibility', 'High scan speed & resolution', 'Industrial & design ready'],
    { Modes: 'Handheld & Fixed', Speed: 'High-Speed Capture', Category: 'Professional 3D' },
  ],
  [
    'Afinia EinScan Pro HD',
    'Pro HD',
    'Camera & 3D Scanners',
    695000,
    775000,
    'High-definition structured light 3D scanner delivering fine geometry detail for engineering and quality inspection.',
    ['Fine surface detail resolution', 'Marker-free & marker alignment', 'Professional CAD integration'],
    { Detail: 'High-Definition HD', Alignment: 'Feature & Marker', Category: 'Industrial 3D' },
  ],
  [
    'Afinia EinScan TranScan C',
    'TranScan C',
    'Camera & 3D Scanners',
    375000,
    420000,
    'Desktop color 3D scanner tailored for capturing crisp 3D geometry and vivid colors on small-to-medium objects.',
    ['Vivid true-color 3D scanning', 'Automated turntable option', 'Clean mesh generation'],
    { Setup: 'Desktop 3D Scanner', Color: 'True-Color Capture', Category: '3D Digitization' },
  ],
  [
    'Afinia EinScan-SE Elite',
    'EinScan-SE',
    'Camera & 3D Scanners',
    148000,
    168000,
    'Entry-level desktop structured light 3D scanner ideal for education, makers, and product prototyping.',
    ['One-click automated scan', 'Fast single-scan speed', 'Easy setup for labs & studios'],
    { Type: 'Desktop Structured Light', Automation: 'Auto Turntable Ready', Category: '3D Scanning' },
  ],
  [
    'Afinia EinScan-SP Platinum',
    'EinScan-SP',
    'Camera & 3D Scanners',
    245000,
    275000,
    'Precision desktop 3D scanner offering higher accuracy and automated multi-angle scanning for detailed parts.',
    ['Higher geometric accuracy', 'Automated rotation scan', 'Export to 3D print & CAD tools'],
    { Type: 'Desktop Precision 3D', Accuracy: 'High-Precision Mode', Category: '3D Scanning' },
  ],
  [
    'Afinia Einstar Handheld 3D Scanner',
    'EINSTAR',
    'Camera & 3D Scanners',
    98000,
    112000,
    'Portable handheld 3D scanner with infrared VCSEL projection for smooth scanning of medium and large objects.',
    ['Infrared eye-safe projection', 'Built-in color camera', 'Lightweight ergonomic grip'],
    { Projection: 'Infrared VCSEL', Portability: 'Handheld Portable', Category: '3D Scanner' },
  ],
  [
    'Microsoft HoloLens 2 Industrial Edition',
    'HoloLens 2 Industrial',
    'Smart Gadgets, AR & VR',
    799999,
    899999,
    'Cleanroom and industrial-ready mixed reality headset built for factory floors, aerospace, and regulated environments.',
    ['Certified for cleanroom & industrial use', 'Enhanced optical calibration', 'Enterprise lifecycle support'],
    { Edition: 'Industrial / Cleanroom', Category: 'Enterprise MR', UseCase: 'Manufacturing & Defense' },
  ],
  [
    'Apple Vision Pro',
    'Vision Pro',
    'Smart Gadgets, AR & VR',
    369000,
    399000,
    'Ultra-high-resolution spatial computing headset blending digital content seamlessly with physical surroundings.',
    ['Micro-OLED high-density displays', 'Eye & hand gesture spatial input', 'Spatial audio & 3D capture'],
    { Category: 'Spatial Computing', Input: 'Eyes, Hands & Voice', Experience: 'AR / VR Spatial' },
  ],
  [
    'EMOTIV EPOC X',
    'EPOC X',
    'EEG & Brain Sensing Devices',
    96000,
    108000,
    '14-channel wireless EEG headset engineered for academic research, BCI development, and cognitive studies.',
    ['14-channel EEG sensor array', 'Wireless low-latency data stream', 'Research software compatible'],
    { Channels: '14-Channel EEG', Grade: 'Research / BCI', Connectivity: 'Wireless' },
  ],
  [
    '3Dconnexion SpaceMouse Enterprise Kit 2',
    '3DX-700107',
    'Computer Hardware & Accessories',
    54500,
    61000,
    'Flagship enterprise 3D navigation bundle for high-throughput CAD teams and engineering workstations.',
    ['6-DoF 3D controller + CAD accessories', 'Enterprise command keys', 'Built for heavy 3D assemblies'],
    { ModelCode: '3DX-700107', Sensor: '6-DoF Controller', Tier: 'Enterprise Kit 2' },
  ],
];

export const INITIAL_SPE_PRODUCTS: SpeProduct[] = RAW_CATALOG.map(
  ([title, model, category, priceINR, originalPriceINR, description, features, specs, inStock], index) => {
    const safeOrig = originalPriceINR > priceINR ? originalPriceINR : Math.round(priceINR * 1.15);
    const discountPercent = Math.max(1, Math.round(((safeOrig - priceINR) / safeOrig) * 100));
    const mainImg = getDistinctImage(index);
    const secondImg = getDistinctImage(index + 1);
    const thirdImg = getDistinctImage(index + 2);
    return {
      id: `spe-${index + 1}`,
      slug: toProductSlug(title),
      sku: `SPE-${String(index + 101).padStart(3, '0')}`,
      model,
      title,
      category,
      priceINR,
      originalPriceINR: safeOrig,
      discountPercent,
      inStock: inStock ?? true,
      moq: '1 Unit / Bulk PO Available',
      importDays: 'India Delivery: 4–10 Days',
      image: mainImg,
      gallery: [mainImg, secondImg, thirdImg],
      showcaseImages: [secondImg, thirdImg],
      videos: [],
      description,
      features,
      specs,
      reviews: [],
    };
  }
);