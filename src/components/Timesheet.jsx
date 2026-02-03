import { useState, useRef, useEffect } from 'react';
import Papa from 'papaparse';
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
        const exportData = entries.map(({ id, ...rest }) => {
            const statuses = getStatus(rest).map(s => s.label).join(', ');
            return {
                ...rest,
                status: statuses,
                officialStart: officialSchedule.start,
                officialEnd: officialSchedule.end
            };
        });

        let dataToExport = exportData;
        if (dataToExport.length === 0) {
            dataToExport = [{
                date: '', timeIn: '', timeOut: '', activity: '', hours: 0, status: '',
                officialStart: officialSchedule.start,
                officialEnd: officialSchedule.end
            }];
        }

        const csv = Papa.unparse(dataToExport);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'ojt_timesheet.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleImport = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                if (results.data.length > 0) {
                    const firstRow = results.data[0];
                    let importSchedule = officialSchedule;

                    if (firstRow.officialStart && firstRow.officialEnd) {
                        importSchedule = {
                            start: firstRow.officialStart,
                            end: firstRow.officialEnd
                        };
                        setOfficialSchedule(importSchedule);
                    }

                    const newEntries = results.data
                        .filter(row => row.date && row.activity)
                        .map((row, index) => {
                            const calculatedHours = calculateHours(row.timeIn, row.timeOut, importSchedule);
                            return {
                                id: Date.now() + index,
                                date: row.date || '',
                                timeIn: row.timeIn || '',
                                timeOut: row.timeOut || '',
                                activity: row.activity || '',
                                hours: calculatedHours
                            };
                        });
                    setEntries(newEntries);
                }
            }
        });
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
                    <Clock className="text-text-secondary" size={24} color="var(--primary)" />
                    <div>
                        <div className="text-2xl font-bold text-primary">{totalHours} hrs</div>
                        <div className="text-xs text-text-secondary uppercase tracking-wider">Total Duration</div>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4 w-full lg:w-auto">
                    <button className="btn btn-secondary flex-1 lg:flex-none justify-center" onClick={() => fileInputRef.current.click()}>
                        <Upload size={18} />
                        Import CSV
                    </button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept=".csv"
                        onChange={handleImport}
                    />

                    <button className="btn btn-secondary flex-1 lg:flex-none justify-center" onClick={handleExport}>
                        <Download size={18} />
                        Export CSV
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
