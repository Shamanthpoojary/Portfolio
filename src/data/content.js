// Central content file — edit facts, dates, and links here.

// The deployed origin. Canonical URLs, the sitemap and social cards are built
// from it, so change it here if the site moves to a custom domain.
export const SITE_URL = "https://shamanthpoojary.vercel.app";

export const personal = {
  name: "Shamanth S Poojary",
  shortName: "Shamanth Poojary",
  role: "Embedded Firmware Engineer",
  tagline: "Bare-Metal & RTOS Firmware · Peripheral Drivers · Audio Products",
  // One description, used for the meta description and social cards — and
  // meant to be pasted unchanged into the GitHub, LinkedIn and dev.to bios.
  bio: "Embedded Firmware Engineer building bare-metal and RTOS firmware in C/C++ for ARM Cortex-M (STM32, ESP32, nRF5), and end-to-end audio products: TWS earbuds, soundbars, party speakers.",
  location: "Udupi, Karnataka, India",
  email: "shamanth25402@gmail.com",
  linkedin: "https://www.linkedin.com/in/shamanth-poojary-3489631a0/",
  github: "https://github.com/Shamanthpoojary",
  instagram: "https://www.instagram.com/yan.shamanth/",
  instagramHandle: "@yan.shamanth",
  summary:
    "Embedded Firmware Engineer specializing in bare-metal and RTOS-based firmware in Embedded C/C++ on ARM Cortex-M platforms (STM32, ESP32, Nordic nRF5). Develops low-level peripheral drivers (GPIO, I2C, SPI, UART), hardware abstraction layers and LVGL-based embedded GUIs; owns board bring-up, firmware debugging and hardware validation using JTAG/SWD, GDB and logic analyzers. Currently driving end-to-end hardware and firmware development of audio products (TWS earbuds, soundbars, party speakers), from schematic and PCB design to firmware, audio tuning and product release, with additional depth in Bluetooth Classic and BLE, GNSS signal processing, Embedded Linux and Yocto.",
};

export const stats = [
  { label: "Years in Embedded", value: "2+" },
  { label: "MCU Platforms", value: "8+" },
  { label: "Core Stack", value: "C / C++ / RTOS" },
];

export const experience = [
  {
    company: "MIVI",
    role: "Firmware Engineer",
    location: "India",
    start: "Jun 2026",
    end: "Present",
    current: true,
    stack: ["Audio Products", "TWS", "Schematic & PCB", "I2S", "Audio Codecs", "DSP Tuning", "Bluetooth"],
    bullets: [
      "Own end-to-end product development of audio products, including Party Boxes, Soundbars, Speakers and TWS devices, handling both hardware and firmware through to product release.",
      "Collaborate with the mechanical and software teams to integrate hardware, firmware and enclosure design and bring products to release.",
      "Work on circuit design, schematic capture, PCB design, hardware bring-up and embedded firmware development.",
      "Develop and tune firmware for TWS earbuds, soundbars and party speakers, including audio amplifiers, I2S interfaces, audio codecs, DSP configurations, microphone integration and speaker system integration.",
      "Handle component selection, vendor analysis, EVK development, technical evaluation and hardware procurement.",
    ],
  },
  {
    company: "SpanIdea Systems Pvt. Ltd.",
    role: "Associate Software Engineer",
    location: "India",
    start: "Jun 2025",
    end: "May 2026",
    current: false,
    stack: ["Linux", "Yocto", "FreeRTOS", "Qt/C++", "STM32", "ESP32"],
    bullets: [
      "Developed Linux device drivers and Linux system-programming applications on Raspberry Pi and BeagleV Ahead platforms, working across the kernel and user-space boundary.",
      "Developed bare-metal and FreeRTOS-based firmware for STM32, STM32-P107, and ESP32-LyraT Mini boards, exercising on-chip peripherals and validating behavior on target hardware.",
      "Built and customized embedded Linux distributions with the Yocto Project, authoring layers and recipes and generating minimal images for target hardware.",
      "Developed GNSS receiver configuration and validation software in Qt/C++ and C.",
    ],
  },
  {
    company: "Zilliot Technologies",
    role: "Embedded Systems Engineer",
    location: "Mangalore, India",
    start: "Jul 2024",
    end: "Jun 2025",
    current: false,
    stack: ["ESP32", "STM32", "LVGL", "BLE Mesh", "EFR32"],
    bullets: [
      "Developed ESP32 firmware under FreeRTOS for touchscreen-based connected devices, implementing Wi-Fi provisioning and RTC time synchronization.",
      "Implemented low-level peripheral drivers and hardware abstraction layers (HAL) for STM32 microcontrollers, covering GPIO, I2C, SPI, UART, EEPROM, and Flash memory.",
      "Designed and integrated LVGL-based embedded GUIs with touchscreen interfacing and display drivers.",
      "Implemented BLE and BLE Mesh stacks and Flash drivers on Silicon Labs EFR32 wireless SoCs.",
      "Performed board bring-up, firmware debugging, and hardware validation using logic analyzers and oscilloscopes to isolate peripheral and signal-level issues.",
      "Conducted unit testing and firmware debugging across driver and application layers to improve system reliability and reduce defects.",
    ],
  },
  {
    company: "SpanIdea Systems Pvt. Ltd.",
    role: "Intern",
    location: "India",
    start: "Jul 2021",
    end: "Aug 2021",
    current: false,
    stack: ["MATLAB", "GNSS", "Signal Processing"],
    bullets: [
      "Analyzed intermediate-frequency (IF) GNSS signals and evaluated signal acquisition techniques, using MATLAB to study GPS C/A code correlation for positioning accuracy.",
    ],
  },
];

export const education = {
  school: "N.M.A.M. Institute of Technology",
  degree: "Bachelor of Engineering (B.E.), Electronics & Communication Engineering",
  start: "Oct 2020",
  end: "May 2024",
  coursework: [
    "Embedded Systems",
    "Microcontrollers",
    "Real-Time Systems",
    "Digital Electronics",
    "Analog Electronics",
    "Communication Systems",
    "Internet of Things (IoT)",
    "Digital Signal Processing (DSP)",
  ],
};

export const skillGroups = [
  {
    label: "Programming",
    ref: "U1",
    items: ["Embedded C", "C", "C++", "Python", "Shell Scripting", "Data Structures & Algorithms"],
  },
  {
    label: "Firmware & RTOS",
    ref: "U2",
    items: [
      "Bare-Metal Programming",
      "FreeRTOS",
      "Zephyr RTOS",
      "RTX5 RTOS",
      "ARM Cortex-M Firmware Development",
      "Hardware Abstraction Layer (HAL)",
      "Peripheral Driver Development",
      "Interrupt Handling (ISR)",
      "Board Bring-up",
      "BSP (Board Support Package)",
    ],
  },
  {
    label: "Hardware & Audio",
    ref: "U3",
    items: [
      "Circuit Design",
      "Schematic Capture",
      "PCB Design",
      "Hardware Bring-up",
      "Component Selection",
      "Audio Tuning",
      "Audio Amplifiers",
      "Audio Codecs",
      "DSP Configuration",
      "Microphone & Speaker Integration",
    ],
  },
  {
    label: "Interfaces & Protocols",
    ref: "U4",
    items: [
      "GPIO",
      "I2C",
      "I2S",
      "SPI",
      "UART",
      "ADC",
      "PWM",
      "USB",
      "EEPROM / Flash",
      "Bluetooth Classic (A2DP, HFP, SPP, RFCOMM, SDP)",
      "BLE (GATT)",
      "BLE Mesh",
      "MQTT",
      "4-20mA Industrial Communication",
    ],
  },
  {
    label: "MCUs & SoCs",
    ref: "U5",
    items: [
      "STM32 (STM32F1, STM32F4)",
      "ESP32 / ESP32-S3",
      "Nordic nRF5 Series",
      "Silicon Labs EFR32",
      "Raspberry Pi",
      "BeagleV Ahead",
    ],
  },
  {
    label: "Signal Processing",
    ref: "U6",
    items: ["Digital Signal Processing (DSP)", "GNSS Signal Processing", "MATLAB"],
  },
  {
    label: "Embedded Linux",
    ref: "U7",
    items: [
      "Linux System Programming",
      "Linux Device Drivers",
      "Yocto Project (layers, recipes, minimal images)",
      "Kernel Cross-Compilation",
      "System Calls",
      "Multithreading",
      "IPC",
      "File Systems",
    ],
  },
  {
    label: "Debug, Test & Validation",
    ref: "U8",
    items: [
      "GDB",
      "JTAG / SWD",
      "Logic Analyzer",
      "Oscilloscope",
      "Firmware Debugging",
      "Hardware Validation",
      "Unit Testing",
      "Code Review",
    ],
  },
  {
    label: "Embedded GUI & Apps",
    ref: "U9",
    items: [
      "LVGL",
      "SquareLine Studio",
      "Display Driver Integration",
      "SPI/RGB Display Interfaces",
      "Qt / C++ Desktop Applications",
    ],
  },
  {
    label: "Tools",
    ref: "U10",
    items: [
      "Git",
      "STM32CubeIDE",
      "Simplicity Studio",
      "PlatformIO",
      "Segger Embedded Studio",
      "VS Code",
      "CMake",
      "Make",
      "JIRA",
    ],
  },
];

// Web3Forms access key. This is a public alias for the destination inbox, not
// a secret — it is meant to ship in client code.
export const contactForm = {
  accessKey: "99b862fa-5bd5-44b8-b96e-6fe1f6638efb",
  endpoint: "https://api.web3forms.com/submit",
};

export const projects = [
  {
    id: "uartx",
    name: "UartX — UART Debugging & Log Analysis",
    org: "Open Source · MIT",
    period: "Sep 2026 – Present",
    status: "active",
    page: "/projects/uartx",
    demo: true,
    repo: "https://github.com/Shamanthpoojary/UartX",
    releases: "https://github.com/Shamanthpoojary/UartX/releases/latest",
    description:
      "Cross-platform serial terminal built around a real firmware problem: reading high-volume logs without deleting log statements and changing the timing that hides the bug. Everything keeps recording; filters decide what you look at.",
    bullets: [
      "Keyword colour rules and independent filter windows over a live serial stream, plus retrospective search across captured output.",
      "Serial terminal with port enumeration, configurable baud and flow control, auto-reconnect, and a send box with command history.",
      "Millisecond timestamps, RX/TX indicators, hex/ASCII views, CR/LF normalisation, and raw session logging to disk.",
      "Ships for Windows (installer and portable), macOS (Intel and Apple Silicon .dmg) and Linux (AppImage, .deb, tarball) from a CMake/Ninja release pipeline.",
    ],
    tech: ["C++17", "Qt 6", "CMake", "Ninja", "Serial / UART", "Windows", "macOS", "Linux"],
    version: "1.4.0",
  },
  {
    id: "gnss-tool",
    name: "GNSS Receiver Configuration Tool & Validation Testbench",
    org: "SpanIdea Systems",
    period: "Jun 2025 – Jan 2026",
    status: "completed",
    description:
      "Desktop GUI application built in Qt/C++ for configuring GNSS receivers over UART and rendering live navigation data, paired with a C-based automated testbench for validating multiple receiver modules.",
    bullets: [
      "Built a Qt/C++ desktop tool that configures GNSS receivers over UART and renders live navigation data, including satellite tracking, signal strength, and positional updates.",
      "Designed a C-based automated testbench for functional validation and performance evaluation of multiple GNSS receiver modules.",
      "Added feature enhancements and maintenance updates driven by results from validation runs.",
    ],
    tech: ["C", "C++", "Qt", "UART", "GNSS", "VS Code", "Segger Embedded Studio"],
  },
  {
    id: "air-quality",
    name: "Air Quality Monitoring Device",
    org: "Zilliot Technologies",
    period: "Feb 2025 – Jun 2025",
    status: "shipped",
    description:
      "ESP32-based touchscreen air quality monitor pulling live environmental data from dual sensors, with a fully custom LVGL interface.",
    bullets: [
      "Integrated SEN66 over I2C and APC1 over UART for environmental sensing.",
      "Built the LVGL GUI in SquareLine Studio and handled touchscreen events.",
      "Wi-Fi connectivity for real-time RTC sync and device configuration.",
    ],
    tech: ["ESP32", "C/C++", "FreeRTOS", "I2C", "UART", "LVGL", "SquareLine Studio", "Wi-Fi", "PlatformIO"],
  },
  {
    id: "flow-meter",
    name: "Industrial Flow Meter Device",
    org: "Zilliot Technologies",
    period: "Aug 2024 – Dec 2024",
    status: "shipped",
    description:
      "STM32F1 firmware for a liquid flow measurement system, including custom display drivers and peripheral abstraction for on-device diagnostics.",
    bullets: [
      "Low-level drivers for display, EEPROM/Flash, and peripheral HAL (GPIO, I2C, SPI, UART).",
      "Customized display driver and bitmap assets for measurement units and branding.",
      "Real-time data acquisition, processing, and on-device measurement display.",
    ],
    tech: ["STM32F1", "C/C++", "FreeRTOS", "I2C", "SPI", "UART", "EEPROM/Flash", "STM32CubeIDE"],
  },
  {
    id: "cogniview",
    name: "CogniView — Resolution-Responsive Surveillance",
    org: "Personal / Academic",
    period: "Oct 2023 – Apr 2024",
    status: "archived",
    description:
      "Raspberry Pi surveillance system that scales video resolution (360p–1080p) on human detection, using OpenCV for detection and face recognition.",
    bullets: [
      "Automatic resolution scaling triggered by human detection.",
      "Face recognition for target tracking with adaptive resolution logic.",
      "Deployed and validated on Embedded Linux (Raspbian).",
    ],
    tech: ["Raspberry Pi", "Embedded Linux", "Python", "OpenCV"],
  },
  {
    id: "ns2-sim",
    name: "Network Simulation using NS-2",
    org: "Academic",
    period: "Aug 2023 – Oct 2023",
    status: "archived",
    description:
      "Simulated network topology and packet communication to analyze round-trip time behavior under varying link and queue configurations.",
    bullets: [
      "Designed topology and simulated packet flow with NS-2.",
      "Analyzed RTT behavior across link/queue configurations.",
      "Visualized and debugged packet flow using NAM.",
    ],
    tech: ["NS-2", "TCL", "NAM"],
  },
];
