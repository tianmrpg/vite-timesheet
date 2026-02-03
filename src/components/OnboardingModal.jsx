import { useState } from 'react';
import { Clock, Check, ShieldAlert } from 'lucide-react';

const OnboardingModal = ({ onSave }) => {
    const [schedule, setSchedule] = useState({
        start: '08:00',
        end: '17:00'
    });
    const [acceptedTerms, setAcceptedTerms] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (acceptedTerms) {
            onSave(schedule);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-sm z-50 overflow-y-auto animate-[fadeIn_0.5s_ease-out]">
            <div className="flex min-h-full items-center justify-center p-4">
                <div className="w-full max-w-lg bg-surface border border-primary/30 shadow-2xl shadow-primary/10 rounded-2xl p-6 sm:p-10 text-center animate-[scaleUp_0.4s_cubic-bezier(0.16,1,0.3,1)]">
                    <div className="mb-6 text-primary bg-primary/10 p-4 rounded-full inline-flex">
                        <Clock size={40} />
                    </div>
                    <h2 className="text-3xl font-bold text-text-primary mb-3">Welcome to OJT Tracker</h2>
                    <p className="text-text-secondary mb-8 leading-relaxed">
                        Set your official schedule to begin.
                    </p>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        <div className="bg-danger/10 border border-danger/20 p-4 rounded-lg text-left mb-2">
                            <div className="flex items-center gap-2 text-danger font-semibold mb-2 text-sm">
                                <ShieldAlert size={16} />
                                <span>Terms & Data Policy</span>
                            </div>
                            <p className="text-sm text-text-secondary leading-relaxed mb-4">
                                This application functions offline. Your data is stored locally in your browser.
                                <strong className="text-text-primary"> You are solely responsible for exporting your CSV backup.</strong>
                                If you clear your browser cache or lose your device without a CSV backup,
                                your records <u className="decoration-danger">cannot be recovered</u>.
                            </p>
                            <div className="flex items-start gap-3">
                                <input
                                    type="checkbox"
                                    id="terms"
                                    className="mt-1 w-4 h-4 accent-primary cursor-pointer"
                                    checked={acceptedTerms}
                                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                                />
                                <label htmlFor="terms" className="text-sm text-text-primary cursor-pointer select-none">
                                    I understand and agree to manage my own backups.
                                </label>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-2 text-left">
                                <label className="text-sm font-medium text-text-secondary">Official Start Time</label>
                                <input
                                    type="time"
                                    className="form-control"
                                    value={schedule.start}
                                    onChange={(e) => setSchedule({ ...schedule, start: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="flex flex-col gap-2 text-left">
                                <label className="text-sm font-medium text-text-secondary">Official End Time</label>
                                <input
                                    type="time"
                                    className="form-control"
                                    value={schedule.end}
                                    onChange={(e) => setSchedule({ ...schedule, end: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-full justify-center mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={!acceptedTerms}
                        >
                            <Check size={20} />
                            Start Tracking
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default OnboardingModal;
