import { useState } from 'react';
import { X, Save } from 'lucide-react';

const EntryModal = ({ isOpen, onClose, onSave, officialSchedule }) => {
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        timeIn: '09:00',
        timeOut: '17:00',
        activity: ''
    });

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const calculateHours = (inTime, outTime, schedule) => {
        if (!inTime || !outTime) return 0;

        // Parse times
        const start = new Date(`2000-01-01T${inTime}`);
        const end = new Date(`2000-01-01T${outTime}`);

        // Strict Mode: Clamp timeOut to officialEnd if it exceeds it
        let effectiveEnd = end;
        if (schedule && schedule.end) {
            const officialEnd = new Date(`2000-01-01T${schedule.end}`);
            if (end > officialEnd) {
                effectiveEnd = officialEnd;
            }
        }

        // If effectiveEnd is before start (e.g. strict end is before time in), 0 hours
        if (effectiveEnd < start) return 0;

        let diff = (effectiveEnd - start) / 1000 / 60 / 60;

        // Break Deduction: Minus 1 hour
        diff = diff - 1;

        // Ensure no negative time
        if (diff < 0) diff = 0;

        // Strict Integer Hours
        return Math.floor(diff);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const hours = calculateHours(formData.timeIn, formData.timeOut, officialSchedule);
        onSave({
            ...formData,
            hours,
            id: Date.now()
        });
        onClose();
        // Reset form for next time
        setFormData({
            date: new Date().toISOString().split('T')[0],
            timeIn: '09:00',
            timeOut: '17:00',
            activity: ''
        });
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 overflow-y-auto animate-[fadeIn_0.3s_ease-out]" onClick={onClose}>
            <div className="flex min-h-full items-center justify-center p-4">
                <div className="w-full max-w-lg glass-panel p-0 relative animate-[scaleUp_0.3s_ease-out]" onClick={e => e.stopPropagation()}>
                    <div className="flex justify-between items-center p-6 border-b border-white/5">
                        <h2 className="text-xl font-semibold text-text-primary">Log New Entry</h2>
                        <button className="text-text-secondary hover:text-text-primary p-2 rounded-lg hover:bg-white/10 transition-colors" onClick={onClose}>
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="p-6 flex flex-col gap-5">
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-text-secondary">Date</label>
                                <input
                                    type="date"
                                    name="date"
                                    className="form-control"
                                    value={formData.date}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-medium text-text-secondary">Time In</label>
                                    <input
                                        type="time"
                                        name="timeIn"
                                        className="form-control"
                                        value={formData.timeIn}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-medium text-text-secondary">Time Out</label>
                                    <input
                                        type="time"
                                        name="timeOut"
                                        className="form-control"
                                        value={formData.timeOut}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-text-secondary">Activity / Task</label>
                                <textarea
                                    name="activity"
                                    className="form-control"
                                    rows="3"
                                    placeholder="What did you work on?"
                                    value={formData.activity}
                                    onChange={handleChange}
                                    required
                                ></textarea>
                            </div>

                            <div className="bg-primary/10 border border-primary/20 rounded-lg p-3">
                                <label className="text-sm font-bold text-primary">Calculated Hours: {calculateHours(formData.timeIn, formData.timeOut, officialSchedule)} hrs</label>
                                <p className="text-xs text-text-secondary mt-1">
                                    *Includes -1hr break deduction and max clamp to official end time.
                                </p>
                            </div>
                        </div>

                        <div className="p-6 bg-black/10 flex justify-end gap-3 rounded-b-xl border-t border-white/5">
                            <button type="button" className="btn btn-secondary" onClick={onClose}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary">
                                <Save size={18} />
                                Save Entry
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EntryModal;
