import { useState, useRef, useEffect } from 'react';
import XLSX from 'xlsx-js-style';
import { Download, Upload, Plus, Trash2, Clock, Calendar, AlertCircle } from 'lucide-react';
import EntryModal from './EntryModal';
import OnboardingModal from './OnboardingModal';

const Timesheet = () => {
    const [officialSchedule, setOfficialSchedule] = useState({
        start: '',
        end: ''
    });

    const [entries, setEntries] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const showOnboarding = !officialSchedule.start || !officialSchedule.end;

    const fileInputRef = useRef(null);

    const isTimeAfter = (time1, time2) => {
        if (!time1 || !time2) return false;
        const [h1, m1] = time1.split(':').map(Number);
        const [h2, m2] = time2.split(':').map(Number);
        return h1 > h2 || (h1 === h2 && m1 > m2);
    };

    const isTimeBefore = (time1, time2) => {
        if (!time1 || !time2) return false;
        const [h1, m1] = time1.split(':').map(Number);
        const [h2, m2] = time2.split(':').map(Number);
        return h1 < h2 || (h1 === h2 && m1 < m2);
    };

    const calculateHours = (inTime, outTime, currentSchedule) => {
        if (!inTime || !outTime) return 0;
        const start = new Date(`2000/01/01 ${inTime}`);
        const end = new Date(`2000/01/01 ${outTime}`);

        // Strict Mode: Clamp timeOut to officialEnd if it exceeds it
        let effectiveEnd = end;
        if (currentSchedule && currentSchedule.end) {
            const officialEnd = new Date(`2000/01/01 ${currentSchedule.end}`);
            if (end > officialEnd) {
                effectiveEnd = officialEnd;
            }
        }

        if (effectiveEnd < start) return 0;

        let diff = (effectiveEnd - start) / 1000 / 60 / 60;

        // Break Deduction: Minus 1 hour
        diff = diff - 1;

        // Ensure no negative time
        if (diff < 0) diff = 0;

        return Math.floor(diff);
    };

    const getStatus = (entry) => {
        const statuses = [];
        if (officialSchedule.start && isTimeAfter(entry.timeIn, officialSchedule.start)) {
            statuses.push({ label: 'Late', type: 'late', bg: 'bg-red-500/10', text: 'text-danger' });
        }
        if (officialSchedule.end && isTimeBefore(entry.timeOut, officialSchedule.end)) {
            statuses.push({ label: 'Undertime', type: 'undertime', bg: 'bg-orange-500/10', text: 'text-orange-400' });
        }
        if (statuses.length === 0) {
            statuses.push({ label: 'On Time', type: 'ontime', bg: 'bg-emerald-500/10', text: 'text-success' });
        }
        return statuses;
    };

    const handleExport = () => {
        // 1. Create a new workbook
        const wb = XLSX.utils.book_new();

        // 2. Define Styles
        const titleStyle = {
            font: { bold: true, sz: 16, color: { rgb: "FFFFFF" } },
            fill: { fgColor: { rgb: "4F46E5" } }, // Indigo 600
            alignment: { horizontal: "center", vertical: "center" },
            border: { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } }
        };

        const headerStyle = {
            font: { bold: true, color: { rgb: "F8FAFC" } },
            fill: { fgColor: { rgb: "1E293B" } }, // Slate 800
            alignment: { horizontal: "center" },
            border: { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } }
        };

        const cellStyle = {
            alignment: { horizontal: "center" },
            border: { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } }
        };

        const statusStyles = {
            'Late': { font: { color: { rgb: "EF4444" } }, ...cellStyle },
            'Undertime': { font: { color: { rgb: "F97316" } }, ...cellStyle },
            'On Time': { font: { color: { rgb: "10B981" } }, ...cellStyle }
        };

        // 3. Prepare Data Rows
        // We'll manually build the worksheet data array to handle merging and specific placement
        const wsData = [

            // Row 1: Title
            [{ v: "OJT TIMESHEET REPORT", s: titleStyle }, null, null, null, null, null],

            // Row 2: Spacer
            [],

            // Row 3: Official Schedule Info
            [
                { v: "Official Start:", s: { font: { bold: true } } },
                { v: officialSchedule.start, s: { alignment: { horizontal: "left" } } },
                null,
                { v: "Official End:", s: { font: { bold: true } } },
                { v: officialSchedule.end, s: { alignment: { horizontal: "left" } } }
            ],

            // Row 4: Spacer
            [],

            // Row 5: Table Headers
            [
                { v: "Date", s: headerStyle },
                { v: "Time In", s: headerStyle },
                { v: "Time Out", s: headerStyle },
                { v: "Activity / Task", s: headerStyle },
                { v: "Hours", s: headerStyle },
                { v: "Status", s: headerStyle }
            ]
        ];

        // 4. Add Entry Rows
        entries.forEach(entry => {
            const statusLabel = getStatus(entry).map(s => s.label).join(', ');
            // Determine style based on primary status
            let currentStyle = cellStyle;
            if (statusLabel.includes('Late')) currentStyle = statusStyles['Late'];
            else if (statusLabel.includes('Undertime')) currentStyle = statusStyles['Undertime'];
            else if (statusLabel.includes('On Time')) currentStyle = statusStyles['On Time'];

            wsData.push([
                { v: entry.date, s: cellStyle },
                { v: entry.timeIn, s: cellStyle },
                { v: entry.timeOut, s: cellStyle },
                { v: entry.activity, s: cellStyle },
                { v: entry.hours, s: cellStyle },
                { v: statusLabel, s: currentStyle }
            ]);
        });

        // 5. Create Worksheet
        const ws = XLSX.utils.aoa_to_sheet(wsData);

        // 6. Configure Column Widths (pixels approx)
        ws['!cols'] = [
            { wch: 15 }, // Date
            { wch: 12 }, // Time In
            { wch: 12 }, // Time Out
            { wch: 40 }, // Activity
            { wch: 10 }, // Hours
            { wch: 15 }  // Status
        ];

        // 7. Configure Merges (Title)
        ws['!merges'] = [
            { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } } // Merge Title across 6 columns
        ];

        // Append to workbook and save
        XLSX.utils.book_append_sheet(wb, ws, "My Timesheet");
        XLSX.writeFile(wb, "Professional_Timesheet.xlsx");
    };

    const handleImport = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });

            // Assume first sheet
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];

            // We need to parse manually somewhat because of our custom layout
            // Or we just scan for the data we need.

            // 1. Get Official Schedule (Row 3, index 2 - 0-based)
            // Cell B3 (Row 2, Col 1) -> Start
            // Cell E3 (Row 2, Col 4) -> End
            const startCell = worksheet['B3'];
            const endCell = worksheet['E3'];

            let importSchedule = officialSchedule;
            if (startCell && endCell) {
                importSchedule = {
                    start: startCell.v,
                    end: endCell.v
                };
                setOfficialSchedule(importSchedule);
            }

            // 2. Get Data (Starts at Row 6, index 5)
            // We can use sheet_to_json with range option
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { range: 4 }); // Headers are at index 4 (Row 5)

            if (jsonData.length > 0) {
                const newEntries = jsonData.map((row, index) => {
                    // Map Excel columns to our keys
                    // Keys will be "Date", "Time In", etc. from the header row
                    // We need to support the keys generated by sheet_to_json

                    const timeIn = row['Time In'] || '';
                    const timeOut = row['Time Out'] || '';

                    const calculatedHours = calculateHours(timeIn, timeOut, importSchedule);

                    return {
                        id: Date.now() + index,
                        date: row['Date'] || '',
                        timeIn: timeIn,
                        timeOut: timeOut,
                        activity: row['Activity / Task'] || '',
                        hours: calculatedHours
                    };
                }).filter(e => e.date && e.activity);

                setEntries(newEntries);
            }
        };
        reader.readAsArrayBuffer(file);
        event.target.value = null;
    };

    const handleAddEntry = (newEntry) => {
        const hours = calculateHours(newEntry.timeIn, newEntry.timeOut, officialSchedule);
        setEntries([...entries, { ...newEntry, hours }]);
    };

    const handleDelete = (id) => {
        setEntries(entries.filter(e => e.id !== id));
    };

    const totalHours = entries.reduce((acc, curr) => acc + (curr.hours || 0), 0);

    return (
        <div className="max-w-7xl mx-auto p-4 sm:p-8 w-full">
            {showOnboarding && (
                <OnboardingModal onSave={setOfficialSchedule} />
            )}

            <header className="mb-8 text-center">
                <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent mb-2">
                    OJT Time Tracker
                </h1>
                <p className="text-text-secondary">Manage your training hours efficiently</p>
            </header>

            {!showOnboarding && (
                <div className="glass-panel mb-8 p-6 flex flex-wrap justify-center items-center gap-6">
                    <div className="flex items-center gap-3">
                        <label className="text-text-secondary text-sm font-medium">Official Start</label>
                        <input
                            type="time"
                            className="bg-black/30 border border-white/10 text-white p-2 rounded-lg cursor-pointer"
                            value={officialSchedule.start}
                            onChange={(e) => setOfficialSchedule(p => ({ ...p, start: e.target.value }))}
                        />
                    </div>
                    <div className="text-text-secondary font-medium">to</div>
                    <div className="flex items-center gap-3">
                        <label className="text-text-secondary text-sm font-medium">Official End</label>
                        <input
                            type="time"
                            className="bg-black/30 border border-white/10 text-white p-2 rounded-lg cursor-pointer"
                            value={officialSchedule.end}
                            onChange={(e) => setOfficialSchedule(p => ({ ...p, end: e.target.value }))}
                        />
                    </div>
                    <div className="flex items-center gap-2 pl-6 sm:border-l border-white/10 text-text-secondary text-sm">
                        <AlertCircle size={16} />
                        <span>Basis for Late/Undertime</span>
                    </div>
                </div>
            )}

            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
                <div className="glass-panel px-6 py-4 flex items-center gap-4 w-full lg:w-auto">
                    <Clock className="text-text-secondary" size={24} color="var(--color-primary)" />
                    <div>
                        <div className="text-2xl font-bold text-primary">{totalHours} hrs</div>
                        <div className="text-xs text-text-secondary uppercase tracking-wider">Total Duration</div>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4 w-full lg:w-auto">
                    <button className="btn btn-secondary flex-1 lg:flex-none justify-center" onClick={() => fileInputRef.current.click()}>
                        <Upload size={18} />
                        Import Excel
                    </button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept=".xlsx, .xls"
                        onChange={handleImport}
                    />

                    <button className="btn btn-secondary flex-1 lg:flex-none justify-center" onClick={handleExport}>
                        <Download size={18} />
                        Export Excel
                    </button>

                    <button className="btn btn-primary flex-1 lg:flex-none justify-center" onClick={() => setIsModalOpen(true)}>
                        <Plus size={18} />
                        Log Entry
                    </button>
                </div>
            </div>

            <div className="glass-panel overflow-hidden">
                {entries.length === 0 ? (
                    <div className="text-center py-20 text-text-secondary">
                        <div className="flex justify-center mb-4 opacity-20">
                            <Calendar size={48} />
                        </div>
                        <p>No entries found. Start by adding a new log or converting a CSV.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-white/5">
                                    <th className="p-4 bg-white/5 text-text-secondary font-semibold text-sm whitespace-nowrap">Date</th>
                                    <th className="p-4 bg-white/5 text-text-secondary font-semibold text-sm whitespace-nowrap">Time In</th>
                                    <th className="p-4 bg-white/5 text-text-secondary font-semibold text-sm whitespace-nowrap">Time Out</th>
                                    <th className="p-4 bg-white/5 text-text-secondary font-semibold text-sm min-w-[200px]">Activity / Task</th>
                                    <th className="p-4 bg-white/5 text-text-secondary font-semibold text-sm whitespace-nowrap">Hours</th>
                                    <th className="p-4 bg-white/5 text-text-secondary font-semibold text-sm whitespace-nowrap">Status</th>
                                    <th className="p-4 bg-white/5 text-text-secondary font-semibold text-sm whitespace-nowrap">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {entries.map((entry) => {
                                    const statuses = getStatus(entry);
                                    return (
                                        <tr key={entry.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                            <td className="p-4 text-text-primary whitespace-nowrap">{entry.date}</td>
                                            <td className="p-4 text-text-primary whitespace-nowrap">{entry.timeIn}</td>
                                            <td className="p-4 text-text-primary whitespace-nowrap">{entry.timeOut}</td>
                                            <td className="p-4 text-text-primary">{entry.activity}</td>
                                            <td className="p-4">
                                                <span className="font-bold text-text-primary">{entry.hours} hrs</span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex flex-wrap gap-2">
                                                    {statuses.map((s, idx) => (
                                                        <span key={idx} className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${s.bg} ${s.text}`}>
                                                            {s.label}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <button
                                                    className="p-2 text-text-secondary hover:text-danger hover:bg-white/10 rounded-lg transition-colors"
                                                    onClick={() => handleDelete(entry.id)}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <EntryModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleAddEntry}
                officialSchedule={officialSchedule}
            />
        </div>
    );
};

export default Timesheet;
