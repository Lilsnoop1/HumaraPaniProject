export interface Product {
  id: number;
  name: string;
  company: string;
  category: string;
  price: number;
  originalPrice?: number;
  image: string;
  description?: string;
  companyImage: string;
  // Tanker-specific fields
  capacity?: number;
  vehicleType?: string;
  driverName?: string;
  driverPhone?: string;
  operationalStatus?: string;
}

export const data: Product[] = [
  {
    id: 1,
    name: "NS Water Tanker",
    company: "NS Water Tankers",
    companyImage: "/images/tank-truck.png",
    image: "https://images.olx.com.pk/thumbnails/580044549-400x300.jpeg",
    category: "Water Tanker Service",
    price: 2500,
    description: "Fresh water supply service available across major Karachi localities.",
    capacity: 5000,
    vehicleType: "TANKER_TRUCK",
    driverName: "Ahmed Khan",
    driverPhone: "+92-300-1234567",
    operationalStatus: "AVAILABLE"
  },
  {
    id: 2,
    name: "Khan Water Tanker Services",
    company: "Khan Tankers",
    companyImage: "/images/tank-truck.png",
    image: "https://i.pinimg.com/736x/97/af/e6/97afe6c711901580786e8be91328bcfa.jpg",
    category: "Water Tanker Service",
    price: 2600,
    description: "Reliable sweet water tankers with quick delivery.",
    capacity: 6000,
    vehicleType: "WATER_TANKER",
    driverName: "Muhammad Khan",
    driverPhone: "+92-301-2345678",
    operationalStatus: "AVAILABLE"
  },
  {
    id: 3,
    name: "Faraz and Co Water Tanker Suppliers",
    company: "Faraz and Co",
    companyImage: "/images/tank-truck.png",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQx7PmCaYYveUd2GgqH20K5Vx57mmLfiSOISA&s",
    category: "Water Tanker Service",
    price: 2400,
    originalPrice: 2600,
    description: "Affordable and fast water tanker service for residential and commercial customers.",
    capacity: 4000,
    vehicleType: "TANKER_TRUCK",
    driverName: "Faraz Ahmed",
    driverPhone: "+92-302-3456789",
    operationalStatus: "IN_TRANSIT"
  },
  {
    id: 4,
    name: "M Sohail and Brother Water Supplier and Contractor",
    company: "M Sohail and Brother",
    companyImage: "/images/tank-truck.png",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS4RzxrWH6prRrou6fy_kNp_a2yGLcYlPvSlg&s",
    category: "Water Tanker Service",
    price: 2700,
    originalPrice: 2900,
    description: "Trusted supplier for sweet water and construction tanker needs.",
    capacity: 7000,
    vehicleType: "WATER_TANKER",
    driverName: "Sohail Malik",
    driverPhone: "+92-303-4567890",
    operationalStatus: "AVAILABLE"
  },
  {
    id: 5,
    name: "Shahid Sweet Water Tanker Supplier",
    company: "Shahid Water",
    companyImage: "/images/tank-truck.png",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRNhRzwB9dFrMGaAHDU37QoIJKODmvVN6fD4HnrO9NLUQV2QQtBm9KEKVjObQKe_4cYVww&usqp=CAU",
    category: "Water Tanker Service",
    price: 2300,
    description: "Reliable sweet water tanker delivery with reasonable pricing.",
    capacity: 3500,
    vehicleType: "DELIVERY_VAN",
    driverName: "Shahid Hussain",
    driverPhone: "+92-304-5678901",
    operationalStatus: "MAINTENANCE"
  },

  // -----------------------------
  // Tank Cleaning Services
  // -----------------------------
  {
    id: 6,
    name: "Aqua Cleaning",
    company: "Aqua Cleaning Service",
    companyImage: "/images/tank-truck.png",
    image: "https://images.olx.com.pk/thumbnails/377082301-800x600.webp",
    category: "Tank Cleaning Service",
    price: 1500,
    originalPrice: 2000,
    description: "Professional underground and overhead water tank cleaning.",
    capacity: undefined,
    vehicleType: "DELIVERY_VAN",
    driverName: "Ali Raza",
    driverPhone: "+92-305-6789012",
    operationalStatus: "AVAILABLE"
  },
  {
    id: 7,
    name: "Noor Water Tank Cleaning Provider",
    company: "Noor Water",
    companyImage: "/images/tank-truck.png",
    image: "https://noortankcleaning.com/wp-content/uploads/2022/04/NoorWaterTankCleaning.jpg",
    category: "Tank Cleaning Service",
    price: 1700,
    originalPrice: 2200,
    description: "Complete water tank cleaning with anti-bacterial treatment.",
    capacity: undefined,
    vehicleType: "DELIVERY_VAN",
    driverName: "Noor Ahmed",
    driverPhone: "+92-306-7890123",
    operationalStatus: "AVAILABLE"
  },
  {
    id: 8,
    name: "SACT Water Tank Cleaning",
    company: "SACT",
    companyImage: "/images/tank-truck.png",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSBlZDvlREtr_dirApzyrXI8Y2cHpmwK_Fd6g&s",
    category: "Tank Cleaning Service",
    price: 1600,
    description: "High-standard and efficient water tank cleaning service.",
    capacity: undefined,
    vehicleType: "OTHER",
    driverName: "Saad Khan",
    driverPhone: "+92-307-8901234",
    operationalStatus: "AVAILABLE"
  }
];
