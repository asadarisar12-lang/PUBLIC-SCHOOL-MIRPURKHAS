export const CHAIRMAN_MESSAGE = {
  name: 'Faisal Ahmed Uqaili',
  role: 'Chairman, Board of Governors',
  office: 'Commissioner, Mirpurkhas Division',
  excerpt:
    'Since its establishment in 1980, our school has remained committed to providing quality education, fostering character, and nurturing future leaders through academic excellence, discipline, and innovation.',
  paragraphs: [
    "Welcome to Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas. Since its establishment in 1980, our school has remained committed to providing quality education, fostering character, and nurturing future leaders through academic excellence, discipline, and innovation.",
    'Education is the foundation of a progressive society. We strive to create an environment where students are encouraged to think critically, act responsibly, and develop confidence alongside moral values, leadership, creativity, physical fitness, and community service.',
    'Under the guidance of the Board of Governors, PSM offers modern classrooms, science and computer laboratories, an Incubation Center, sports facilities, separate boys and girls hostels, a 24-hour medical dispensary, and dual board pathways under BISE Mirpurkhas and AKU-EB Karachi.',
    'I extend my sincere appreciation to our Principal, faculty members, administrative staff, parents, alumni, and well-wishers for their unwavering commitment to shaping the school’s proud legacy.',
  ],
} as const;

export interface FormerPrincipal {
  sr: number;
  name: string;
  from: string;
  to: string;
  duration: string;
  current?: boolean;
}

export const FORMER_PRINCIPALS: FormerPrincipal[] = [
  { sr: 17, name: 'Prof. Engr. Imran Ahmed Larik', from: '02-05-2023', to: 'Present', duration: '2023–Present', current: true },
  { sr: 16, name: 'Mr. Naheed Awan', from: '21-07-2022', to: '01-05-2023', duration: '9 months' },
  { sr: 15, name: 'Prof. Habibullah Gorchani', from: '21-11-2021', to: '20-07-2022', duration: '8 months' },
  { sr: 14, name: 'Mr. M. Ibrahim Kundhar', from: '12-11-2016', to: '20-11-2021', duration: '5 years' },
  { sr: 13, name: 'Prof. Habibullah Gorchani', from: '16-08-2016', to: '11-11-2016', duration: '3 months' },
  { sr: 12, name: 'Prof. Abdul Majeed Hur', from: '01-10-2014', to: '15-08-2016', duration: '1 year 10 months' },
  { sr: 11, name: 'Prof. Habibullah Gorchani', from: '12-11-2012', to: '30-09-2014', duration: '1 year 10 months' },
  { sr: 10, name: 'Mr. Muhammad Azam Sahito', from: '12-02-2011', to: '12-11-2012', duration: '1 year 9 months' },
  { sr: 9, name: 'Prof. Muhammad Yamin Sheikh', from: '02-06-2005', to: '11-02-2011', duration: '~5 years 8 months' },
  { sr: 8, name: 'Prof. Baderuddin S. Daudpota', from: '01-06-2001', to: '01-06-2005', duration: '4 years' },
  { sr: 7, name: 'Prof. M. Yamin Sheikh', from: '09-04-2001', to: '31-05-2001', duration: '2 months' },
  { sr: 6, name: 'Prof. Dr. Khair Muhammad (KM) Larik', from: '19-07-1999', to: '08-04-2001', duration: '1 year 9 months' },
  { sr: 5, name: 'Prof. Baderuddin S. Daudpota', from: '01-01-1987', to: '19-07-1999', duration: '12 years 6 months' },
  { sr: 4, name: 'Dr. Shafi Muhammad A. Mahar', from: '08-12-1985', to: '13-10-1986', duration: '10 months' },
  { sr: 3, name: 'Dr. Jan Muhammad F. Qureshi', from: '18-05-1985', to: '08-12-1985', duration: '6 months' },
  { sr: 2, name: 'Mr. Shah Muhammad Shah A. Syed', from: '18-05-1982', to: '18-05-1985', duration: '3 years' },
  { sr: 1, name: 'Prof. Dr. Muhammad Shareef Memon', from: '01-06-1980', to: '17-05-1982', duration: '1 year 11 months' },
];

export interface AchieverRecord {
  year: string;
  name: string;
  fatherName: string;
  grade: string;
  board: 'AKU-EB' | 'BISE';
  level: 'SSC' | 'HSC';
  position?: string;
}

export const BOARD_POSITION_HOLDERS: AchieverRecord[] = [
  { year: '2025', name: 'Danish Kumar', fatherName: 'Talo', grade: 'A-1', board: 'BISE', level: 'HSC', position: '1st Position BISE Mirpurkhas' },
  { year: '2025', name: 'Syed Abdullah', fatherName: 'Syed Razi Shah', grade: 'A-1', board: 'BISE', level: 'HSC', position: '2nd Position BISE Mirpurkhas' },
  { year: '2024', name: 'Jhaman Das', fatherName: 'Tilok Chand', grade: 'A-1', board: 'BISE', level: 'HSC', position: '3rd Position BISE Mirpurkhas' },
];

export const AKUEB_ACHIEVERS_2026: AchieverRecord[] = [
  { year: '2026', name: 'TEHAL DAS', fatherName: 'SOOMAR', grade: 'A-1', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'AMRAT KUMAR', fatherName: 'JHARO', grade: 'A-1', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'SANTOSH KUMAR', fatherName: 'PREMCHAND', grade: 'A-1', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'KHEEMCHAND', fatherName: 'RAMESH KUMAR', grade: 'A-1', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'MUHAMMAD MUBEEN', fatherName: 'MOCHARO', grade: 'A-1', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'MUKESH KUMAR', fatherName: 'JUMOON', grade: 'A-1', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'MUHAMMAD AWAIS', fatherName: 'MUHAMMAD URIS', grade: 'A-1', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'BENAZEER RIZWAN', fatherName: 'RIZWAN ALI', grade: 'A-1', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'CHANDAR KUMAR', fatherName: 'GULO', grade: 'A-1', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'SAMEER KUMAR', fatherName: 'KISHWAR', grade: 'A', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'ASAD ALI', fatherName: 'AHSAN ALI', grade: 'A', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'SIDRA-TUL-MUNTAHA', fatherName: 'MOHAMMAD AAMIR FAROOQUI', grade: 'A', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'KIRSHAN', fatherName: 'ARJUN', grade: 'A', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'ABDUL QADEER', fatherName: 'INAYAT', grade: 'A', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'BABU RAM', fatherName: 'LALO', grade: 'A', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'KHUDA BUX', fatherName: 'MUHAMMAD KHAN', grade: 'A', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'GHULAM MUHAMMAD', fatherName: 'ABDULLAH', grade: 'A', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'DOLAT KUMAR', fatherName: 'BIRDHO', grade: 'A', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'ALTAF HUSSAIN', fatherName: 'NIAZ ALI', grade: 'A', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'AKSHAY KUMAR', fatherName: 'SAJAN MAL', grade: 'A', board: 'AKU-EB', level: 'SSC' },
  { year: '2026', name: 'ZOBIA RIZWAN', fatherName: 'RIZWAN ALI', grade: 'B++', board: 'AKU-EB', level: 'HSC' },
  { year: '2026', name: 'NOMAN', fatherName: 'AIJAZ ALI', grade: 'B+', board: 'AKU-EB', level: 'HSC' },
  { year: '2026', name: 'ALI MEER', fatherName: 'ABDULLAH KHAN CHANDIO BALOUCH', grade: 'B', board: 'AKU-EB', level: 'HSC' },
];

export const BISE_ACHIEVERS_ARCHIVE: AchieverRecord[] = [
  { year: '2025', name: 'Danish Kumar', fatherName: 'Talo', grade: 'A-1', board: 'BISE', level: 'HSC', position: '1st Position' },
  { year: '2025', name: 'Syed Abdullah', fatherName: 'Syed Razi Shah', grade: 'A-1', board: 'BISE', level: 'HSC', position: '2nd Position' },
  { year: '2024', name: 'Jhaman Das', fatherName: 'Tilok Chand', grade: 'A-1', board: 'BISE', level: 'HSC', position: '3rd Position' },
  { year: '2024', name: 'Hishmat Rai', fatherName: 'Kelash', grade: 'A-1', board: 'BISE', level: 'HSC' },
  { year: '2023', name: 'Mir Basit', fatherName: 'Hadi Bux', grade: 'A-1', board: 'BISE', level: 'HSC' },
  { year: '2022', name: 'Muhammad Hamza', fatherName: 'Muhammad Akbar', grade: 'A-1', board: 'BISE', level: 'HSC' },
  { year: '2021', name: 'M. Hassan', fatherName: 'A. Qayoom Shaikh Mansoori', grade: 'A-1', board: 'BISE', level: 'HSC' },
  { year: '2020', name: 'Asjad Nasir', fatherName: 'Prof. Muhammad Nasir', grade: 'A-1', board: 'BISE', level: 'HSC' },
  { year: '2020', name: 'Farhan', fatherName: 'Abdul Qadir Rahimoon', grade: 'A-1', board: 'BISE', level: 'HSC' },
  { year: '2019', name: 'Mansoor Ahmed', fatherName: 'Sikander Ali Leghari', grade: 'A-1', board: 'BISE', level: 'HSC' },
  { year: '2018', name: 'Mubeen', fatherName: 'M. Zafar Ullah Jat', grade: 'A-1', board: 'BISE', level: 'HSC' },
  { year: '2017', name: 'Bashir Ahmed', fatherName: 'Jam Khan', grade: 'A', board: 'BISE', level: 'HSC' },
  { year: '2026', name: 'Pervez Ali', fatherName: 'Muhammad', grade: 'A', board: 'BISE', level: 'SSC' },
  { year: '2026', name: 'Ghulam Abbas', fatherName: 'Abdul Majeed', grade: 'A', board: 'BISE', level: 'SSC' },
  { year: '2026', name: 'Farman Ali', fatherName: 'Jumoon', grade: 'A', board: 'BISE', level: 'SSC' },
  { year: '2026', name: 'Mehtab', fatherName: 'Usman Ali', grade: 'A', board: 'BISE', level: 'SSC' },
  { year: '1994', name: 'Sher Ali', fatherName: 'Allah Dad Khan Jarwar', grade: 'A-1', board: 'BISE', level: 'HSC' },
  { year: '1992', name: 'Bheesham', fatherName: 'Ramesh Kumar', grade: 'A-1', board: 'BISE', level: 'HSC' },
  { year: '1991', name: 'Fayyaz Rasool', fatherName: 'Rasool Bux Memon', grade: 'A-1', board: 'BISE', level: 'SSC' },
  { year: '1990', name: 'Ali Ahmed', fatherName: 'H.M. Siddique Talpur', grade: 'A-1', board: 'BISE', level: 'SSC' },
  { year: '1989', name: 'Abdul Rasheed', fatherName: 'M. Shareef Narejo', grade: 'A-1', board: 'BISE', level: 'SSC' },
  { year: '1988', name: 'Mumtaz Ali', fatherName: 'Ghulam Hussain Samo', grade: 'A-1', board: 'BISE', level: 'SSC' },
  { year: '1986', name: 'Aqil Shah', fatherName: 'Miral Syed', grade: 'A-1', board: 'BISE', level: 'SSC' },
  { year: '1984', name: 'Abdul Khaliq', fatherName: 'M. Aqib Panhwar', grade: 'A-1', board: 'BISE', level: 'SSC' },
];

export interface LandDonor {
  name: string;
  area: string;
  location: string;
}

export const SCHOOL_LAND_DONORS: LandDonor[] = [
  { name: 'Mir Mohammad Khan (Mir Aachan Talpur)', area: '26-00 Acres', location: 'Mirpurkhas' },
  { name: 'Syed Mehdi Ali Shah Rizvi', area: '5-00 Acres', location: 'Mirpurkhas' },
  { name: 'Syed Ghulam Hyder Shah Rizvi', area: '5-32 Acres', location: 'Mirpurkhas' },
  { name: 'Government Land', area: '5-00 Acres', location: 'Mirpurkhas' },
];

export const AGRI_LAND_DONORS: LandDonor[] = [
  { name: 'Mr. Faiz Muhammad Abdul Karim Pali', area: '54-34 Acres', location: 'Umerkot' },
  { name: 'Kazi Muhammad Mohsin Pali', area: '49-37 Acres', location: 'Umerkot' },
  { name: 'Mr. Muhammad Ramzan Shedi', area: '39-15 Acres', location: 'Umerkot' },
  { name: 'Nawab Muhammad Yusuf Talpur', area: '32-15 Acres', location: 'Samaro' },
  { name: 'Kazi Muhammad Usman', area: '25-00 Acres', location: 'Umerkot' },
  { name: 'Mr. Muhammad Haroon', area: '24-00 Acres', location: 'Umerkot' },
  { name: 'Kazi Muhammad Ashraf', area: '20-00 Acres', location: 'Umerkot' },
  { name: 'Haji Walidad Banglani', area: '18-24 Acres', location: 'K.G.M.' },
  { name: 'Mr. Muhammad Mureed', area: '11-15 Acres', location: 'Umerkot' },
];

export interface MonetaryDonor {
  name: string;
  amount: string;
  note?: string;
}

export const CASH_DONORS: MonetaryDonor[] = [
  { name: 'Mr. Faisal Ahmed Uqaili', amount: 'Rs. 4.8 Million', note: 'Commissioner MPK (Merit-Grant Scholarship)' },
  { name: 'Mir Anwar Ali Khan Talpur', amount: 'Rs. 1 Million', note: 'Chairman, District Council MPK' },
  { name: 'Mr. Sohaib Baig', amount: 'Rs. 100,000' },
  { name: 'Rais Arif Khan Bhurgri', amount: 'Rs. 100,000' },
  { name: 'Sardar Bahadur Mir Haji Allahdad', amount: 'Rs. 30,000' },
  { name: 'Mr. Ghulam Muhammad Diplo', amount: 'Rs. 30,000' },
  { name: 'Raja Muhammad Iqbal', amount: 'Rs. 30,000' },
  { name: 'Mir Ghulam Mustafa', amount: 'Rs. 25,000' },
  { name: 'Mr. Khuda Bux', amount: 'Rs. 20,381' },
  { name: 'Haji Hussain Bux Mari', amount: 'Rs. 20,000' },
  { name: 'Ch. M. Aslam', amount: 'Rs. 20,000' },
  { name: 'Haji M. Shafi', amount: 'Rs. 20,000' },
  { name: 'Mr. Ghulam M. Nohri', amount: 'Rs. 20,000' },
  { name: 'Mr. M. Rafique Kachelo', amount: 'Rs. 15,000' },
  { name: 'Haji M. Hayat Talpur', amount: 'Rs. 15,000' },
  { name: 'Ch. Sharif', amount: 'Rs. 15,000', note: 'Digri' },
  { name: 'Seth Undeldas', amount: 'Rs. 13,950' },
  { name: 'Seth Harchand Rai', amount: 'Rs. 12,000' },
  { name: 'Mr. Niaz M. Wasan', amount: 'Rs. 10,000' },
  { name: 'Syed Qurban Ali Shah', amount: 'Rs. 10,000' },
  { name: 'Syed Ghulam Hyder Shah', amount: 'Rs. 10,000' },
  { name: 'Rais M. Khan Junejo', amount: 'Rs. 10,000' },
  { name: 'Ch. Sharif', amount: 'Rs. 10,000', note: 'KGM' },
  { name: 'Haji Mitho Khan Bugho', amount: 'Rs. 10,000' },
  { name: 'Seth Nihal Chand', amount: 'Rs. 10,000' },
  { name: 'Dr. Harchand Rai', amount: 'Rs. 10,000' },
  { name: 'Haji Allah Jurio', amount: 'Rs. 10,000' },
  { name: 'Mr. Ahmed Ali', amount: 'Rs. 10,000' },
  { name: 'Rais Ghulam Hyder Wasan', amount: 'Rs. 10,000' },
  { name: 'Mr. M. Hashim', amount: 'Rs. 8,000' },
  { name: 'Abdul Majeed Bhambro', amount: 'Rs. 7,000' },
  { name: 'Pribdas Sital Das', amount: 'Rs. 5,725' },
  { name: 'Mr. M. Ashraf', amount: 'Rs. 5,225' },
  { name: 'Arbab Ali Hassan', amount: 'Rs. 5,100' },
  { name: 'Haji Ahmed Khan Bhurgri', amount: 'Rs. 5,000' },
];

export const SPECIAL_DONORS: MonetaryDonor[] = [
  { name: 'Sindh Education Foundation (2024)', amount: 'Rs. 9 Million', note: 'Institutional Grant' },
  { name: 'STEAM 2024 Donation (SEF)', amount: 'Rs. 1 Million', note: 'Institutional Grant' },
  { name: 'Mr. Zahoor Bughti', amount: 'Rs. 100,000', note: '2nd Parkarians Carnival 2024' },
  { name: 'Mr. Muhammad Ali Hashmani', amount: 'Rs. 100,000', note: '2nd Parkarians Carnival 2024' },
  { name: 'Mr. Ghulam Murtaza Samoo & Group', amount: 'Rs. 60,000', note: '1st Parkarians Carnival 2023' },
  { name: 'Mr. Azam & Group (Batch 1993)', amount: 'Rs. 50,000', note: '1st Parkarians Carnival 2023' },
  { name: 'Mr. Zulfiqar Arbab', amount: 'Rs. 50,000', note: '1st Parkarians Carnival 2023' },
  { name: 'Mr. Asad Ali Mangrio', amount: 'Rs. 50,000', note: '1st Parkarians Carnival 2023' },
  { name: 'Mr. Abdul Khalil Thebo', amount: 'Rs. 50,000', note: '1st Parkarians Carnival 2023' },
  { name: 'Mr. Ghulam Qadir Junejo', amount: 'Rs. 50,000', note: '1st Parkarians Carnival 2023' },
  { name: 'Mr. Ali Hassan Arain', amount: 'Rs. 50,000', note: '1st Parkarians Carnival 2023' },
  { name: 'Mr. Syed Aqil Shah', amount: 'Rs. 50,000', note: '1st Parkarians Carnival 2023' },
  { name: 'Dr. Tauha Hussain Ali (VC MUET)', amount: '8 Computers + Rs. 30,000', note: '1st Parkarians Carnival 2023' },
  { name: 'Mr. Khalil Hussain Mangrio', amount: 'Rs. 30,000', note: '1st Parkarians Carnival 2023' },
  { name: 'Mr. Rizwan Ali Rajar', amount: 'Rs. 30,000', note: '1st Parkarians Carnival 2023' },
  { name: 'Mehboob Ali Khaskheli (2025)', amount: 'Rs. 10,000', note: 'Donation 2025' },
  { name: 'Mr. Syed Aqil Shah', amount: 'Rs. 10,000', note: '2nd Parkarians Carnival 2024' },
  { name: 'Mr. Amir Abbasi', amount: 'Rs. 10,000', note: '2nd Parkarians Carnival 2024' },
  { name: 'Mr. Asif Ali Khaskheli', amount: 'Rs. 10,000', note: '1st Parkarians Carnival 2023' },
  { name: 'Mr. Zahoor Bughti', amount: 'Rs. 10,000', note: '1st Parkarians Carnival 2023' },
  { name: 'Mr. Ghulam Shabir Khaskheli', amount: 'Rs. 10,000', note: '1st Parkarians Carnival 2023' },
  { name: 'Mr. Mir Dhani Bux', amount: 'Rs. 5,000', note: '1st Parkarians Carnival 2023' },
];

export interface ManagementMember {
  name: string;
  designation: string;
  unit: string;
  responsibility: string;
  tier: 'executive' | 'hod' | 'section';
}

export const SCHOOL_MANAGEMENT_TEAM: ManagementMember[] = [
  {
    name: 'Prof. Engr. Imran Ahmed Larik',
    designation: 'Principal',
    unit: 'Executive Head',
    responsibility: 'Head of PSM · BE-MUET, M.Ed (AKU-EB), MS Education',
    tier: 'executive',
  },
  {
    name: 'Prof. Muhammad Nawaz',
    designation: 'Lecturer',
    unit: 'Mathematics / Admissions',
    responsibility: 'Head of Math Department & Director of Admissions',
    tier: 'hod',
  },
  {
    name: 'Prof. Engr. Jugal Kumar',
    designation: 'Lecturer',
    unit: 'Computer Science / ITC',
    responsibility: 'Head of CS/ITC, SEF Focal Person & Website In-Charge',
    tier: 'hod',
  },
  {
    name: 'Prof. Muhammad Usman',
    designation: 'Lecturer',
    unit: 'Sindhi',
    responsibility: 'Head of Sindhi Department',
    tier: 'hod',
  },
  {
    name: 'Ms. Ghulam Fatima',
    designation: 'Subject Specialist',
    unit: 'Chemistry',
    responsibility: 'Head of Chemistry & In-Charge AKU-EB',
    tier: 'hod',
  },
  {
    name: 'Mr. Zain Ul Abden',
    designation: 'Subject Specialist',
    unit: 'Physics',
    responsibility: 'Head of Physics & In-Charge Sindh Board (BISE)',
    tier: 'hod',
  },
  {
    name: 'Mr. Talha Rehman',
    designation: 'Subject Specialist',
    unit: 'Physics / Elementary',
    responsibility: 'In-Charge Elementary Section & Campus Internet',
    tier: 'hod',
  },
  {
    name: 'Mr. Manthar Ali',
    designation: 'Subject Specialist',
    unit: 'English & Student Affairs',
    responsibility: 'In-Charge Messing, Events, CCTV & House Master',
    tier: 'hod',
  },
  {
    name: 'Engr. Rajesh Kumar',
    designation: 'Subject Specialist',
    unit: 'Computer Science / IT',
    responsibility: 'In-Charge Incubation Center (XCUBATOR) & Website',
    tier: 'hod',
  },
  {
    name: 'Mr. M. Gohar Sindhoo',
    designation: 'Administrator',
    unit: 'Administration',
    responsibility: 'Campus operations, records, and office administration',
    tier: 'section',
  },
  {
    name: 'Mr. Faizan Laghari',
    designation: 'Accountant / Bursar',
    unit: 'Accounts & Finance',
    responsibility: 'Fee vouchers, payroll, and financial stewardship',
    tier: 'section',
  },
  {
    name: 'Mrs. Saiqa Khaskheli',
    designation: 'Section Head',
    unit: 'Primary Section / Sindhi',
    responsibility: 'Head of Primary Section (Junior Campus)',
    tier: 'section',
  },
  {
    name: 'Ms. Farzana Anjum',
    designation: 'PST',
    unit: 'Junior Campus',
    responsibility: 'Primary Staff · English, Math & Social Studies',
    tier: 'section',
  },
];

export interface StaffGroup {
  group: string;
  members: { name: string; role: string }[];
}

export const ADMIN_STAFF_GROUPS: StaffGroup[] = [
  {
    group: 'Administrative Staff',
    members: [
      { name: 'Muhammad Gohar Sindhoo', role: 'Admin' },
      { name: 'Faizan Ali', role: 'Accountant' },
      { name: 'Raheel', role: 'Receptionist' },
      { name: 'Amjad', role: 'Clerk' },
      { name: 'Atta Ur Rehman', role: 'Purchase Assistant' },
    ],
  },
  {
    group: 'Laboratory Staff',
    members: [
      { name: 'Sadia Aftab', role: 'Lab Assistant (Physics)' },
      { name: 'Suresh', role: 'Lab Assistant (Biology)' },
      { name: 'M. Majeed', role: 'Lab Assistant (Chemistry)' },
      { name: 'Mir Abdul Muhaymin Talpur', role: 'Lab Assistant (Computer Lab)' },
    ],
  },
  {
    group: 'Hostel Staff',
    members: [
      { name: 'Zulekha', role: 'House Keeper' },
      { name: 'Rizwana Rajput', role: 'House Warden' },
      { name: 'Ghulam Fatima', role: 'Maid' },
    ],
  },
  {
    group: 'Technical Staff',
    members: [
      { name: 'Anees Ahmed', role: 'Electrician' },
      { name: 'Liaquat Ali', role: 'Driver' },
      { name: 'Alam Khan', role: 'Pump Driver' },
      { name: 'Nawab Khan', role: 'Carpenter' },
    ],
  },
  {
    group: 'Security Staff',
    members: [
      { name: 'Ahmed Khaskheli', role: 'Security' },
      { name: 'Nawaz Ali', role: 'Security' },
      { name: 'Hameed', role: 'Security' },
      { name: 'Kazim Ali', role: 'Security' },
      { name: 'Inayat Ali', role: 'Security' },
    ],
  },
  {
    group: 'Mess Staff',
    members: [
      { name: 'Mohammad Aslam', role: 'Head Cook' },
      { name: 'Abdullah', role: 'Chapati Cook' },
      { name: 'Abdul Sattar', role: 'Chapati Cook' },
      { name: 'Muhammad Bachal', role: 'Chapati Cook' },
    ],
  },
  {
    group: 'Support Staff',
    members: [
      { name: 'Shahbas Ali', role: 'Peon' },
      { name: 'Sakhawat Ali', role: 'Peon' },
      { name: 'Sajid Ali', role: 'Peon' },
      { name: 'Ali Gohar', role: 'Peon (Principal Office)' },
      { name: 'Ayoub', role: 'Peon' },
      { name: 'Baharo', role: 'Peon' },
    ],
  },
];

export const CAMPUS_DIRECTIONS = {
  name: 'Mir Sher Muhammad Khan Talpur Public School',
  address: 'Near Polytechnic College, Jhuluri Road, Mirpurkhas, Sindh, Pakistan',
  hours: 'Monday – Saturday · 8:00 AM – 2:00 PM',
  phone: '+92 333 2684955',
  admissionsPhone: '+92 333 7594174',
  email: 'Principal@psm.edu.pk',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Mir+Sher+Muhammad+Khan+Talpur+Public+School+Jhuluri+Road+Mirpurkhas',
  landmarks: [
    'Directly adjacent to Government Polytechnic College, Mirpurkhas',
    'Located along Jhuluri Road with direct rickshaw and bus access',
    'Short drive from Mirpurkhas Railway Station & Main Town Center',
  ],
} as const;
