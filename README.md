# OJT Time Tracker

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)

A premium, offline-capable web application designed for students and trainees to track their On-the-Job Training (OJT) hours efficiently. Built with modern web technologies, it ensures strict adherence to official schedules while providing a seamless user experience.

## ✨ Key Features

- **🕒 Strict Timekeeping Logic**:
  - **Auto-Deduction**: Automatically subtracts a 1-hour break from every entry.
  - **No Overtime Policy**: Hours worked past the official end time are strictly clamped (e.g., clocking out at 7:00 PM when official end is 5:00 PM counts as 5:00 PM).
  - **Integer-Only Tracking**: Calculates full hours only (minutes are ignored for the final count).

- **📊 Smart Status Indicators**:
  - Automatically flags entries as **Late**, **Undertime**, or **On Time** based on your configured schedule.

- **💾 Offline & Persistent**:
  - **Excel Power**: Data is stored via Professional Excel (.xlsx) export/import.
  - **Metadata Preservation**: Your "Official Schedule" settings are embedded in the exported file (Row 3), so they are automatically restored when you import your file later.

- **🎨 Modern UI**:
  - Fully responsive design using **Tailwind CSS**.
  - Dark mode aesthetic with glassmorphism effects.
  - Optimized for both desktop and mobile use.

## 🛠️ Tech Stack

- **Framework**: React (Vite)
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Data Handling**: `xlsx-js-style` (Excel generation with professional formatting)

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/yourusername/ojt-timesheet.git
    cd ojt-timesheet
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Run the development server**:
    ```bash
    npm run dev
    ```

4.  **Open the app**:
    Visit `http://localhost:5173` in your browser.

## 📱 How to Use

1.  **Onboarding**: 
    - Upon first load, you will be prompted to set your **Official Start** and **End Times**.
    - You must accept the **Terms & Data Policy** (acknowledging that you are responsible for your own data backups).

2.  **Logging Time**:
    - Click **Log Entry**.
    - Select Date, Time In, and Time Out.
    - Enter a brief description of your activity.
    - The system will auto-calculate hours based on the strict logic rules.

3.  **Exporting Data (Backup)**:
    - Click **Export Excel** to download your current timesheet as a formatted `.xlsx` file.
    - **Crucial**: This is your only backup. If you clear your browser cache or change devices, you will need this file to restore your progress.

4.  **Importing Data**:
    - Click **Import Excel** and select your previously exported, valid OJT Timesheet Excel file.
    - The app will restore all entries and your official schedule settings.

## ⚠️ Data Responsibility

This application functions **offline**. It does not store data in a cloud database. 
**You are solely responsible for exporting your Excel backup.** Losing your file means losing your tracking records.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
