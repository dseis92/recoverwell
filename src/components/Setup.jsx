import React, { useState } from 'react';
import { Rocket, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { Astronaut, Planet } from './zeno/Art';

const SUBSTANCES = [
  'Alcohol', 'Opioids', 'Stimulants (cocaine, meth)', 'Cannabis',
  'Benzodiazepines', 'Nicotine', 'Gambling', 'Multiple substances', 'Other',
];

const GOALS = [
  { id: 'sobriety', label: 'Maintain sobriety' },
  { id: 'health', label: 'Improve my health' },
  { id: 'family', label: 'Rebuild family relationships' },
  { id: 'work', label: 'Stabilize my career' },
  { id: 'mental', label: 'Improve mental health' },
  { id: 'financial', label: 'Financial stability' },
  { id: 'community', label: 'Build a sober community' },
];

export default function Setup({ onComplete }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '',
    substance: '',
    sobrietyDate: new Date().toISOString().split('T')[0],
    sobrietyTime: '00:00',
    dailyCost: '20',
    goals: [],
    habits: [
      { id: 1, name: 'Exercise', emoji: '🏃' },
      { id: 2, name: 'Meditate', emoji: '🧘' },
      { id: 3, name: 'Attend a meeting', emoji: '🤝' },
      { id: 4, name: 'Journal', emoji: '📓' },
      { id: 5, name: 'Connect with sponsor', emoji: '📞' },
    ],
    communityPosts: [],
    moodLog: [],
    habitLog: {},
    cbaAnalysis: { pros_use: '', cons_use: '', pros_quit: '', cons_quit: '' },
    relapseWarnings: [],
    relapseActions: [],
  });

  const steps = [
    { title: 'Welcome aboard', subtitle: "Let's chart your recovery journey — a few coordinates, zero judgment" },
    { title: 'What are you recovering from?', subtitle: 'Name the force you are steering away from — this tailors your support' },
    { title: 'Your launch date', subtitle: 'When did your recovery begin? Every orbit counts from here.' },
    { title: 'Daily spending', subtitle: 'See the fuel money you are keeping aboard' },
    { title: 'Your mission goals', subtitle: 'What destinations matter most to you?' },
  ];

  const toggleGoal = (id) => {
    setForm(f => ({
      ...f,
      goals: f.goals.includes(id) ? f.goals.filter(g => g !== id) : [...f.goals, id],
    }));
  };

  const canProceed = () => {
    if (step === 0) return form.name.trim().length > 0;
    if (step === 1) return form.substance.length > 0;
    if (step === 2) return form.sobrietyDate.length > 0;
    if (step === 3) return true;
    if (step === 4) return form.goals.length > 0;
    return true;
  };

  const handleFinish = () => {
    const sobrietyDateTime = new Date(`${form.sobrietyDate}T${form.sobrietyTime}:00`).toISOString();
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    onComplete({
      ...form,
      sobrietyDate: sobrietyDateTime,
      timezone,
      createdAt: new Date().toISOString()
    });
  };

  return (
    <div className="min-h-dvh w-full flex flex-col items-center px-4 sm:px-6 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pt-[calc(2.5rem+env(safe-area-inset-top))] sm:pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
      <div className="w-full max-w-md min-w-0 my-auto fade-in">
        {/* Logo */}
        <div className="flex flex-col items-center mb-6 sm:mb-8 min-w-0">
          <div className="flex items-end justify-center gap-1 mb-1 max-w-full" aria-hidden="true">
            <span className="zeno-bob inline-block"><Astronaut size={96} /></span>
            <span className="zeno-float inline-block"><Planet size={52} color="#67D7E8" /></span>
          </div>
          <h1 className="text-3xl font-black text-white text-center break-words max-w-full">Chart your launch</h1>
          <p className="text-gray-400 text-sm mt-1 text-center px-2">A few coordinates, then we travel together.</p>
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-2 mb-6 sm:mb-8" aria-hidden="true">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                i === step ? 'w-9 bg-cyan-400 shadow-[0_0_12px_rgba(103,215,232,.7)]' : i < step ? 'w-4 bg-pink-300' : 'w-4 bg-gray-700'
              }`}
            />
          ))}
        </div>

        {/* Step content */}
        <div className="bg-gray-900 rounded-[32px] p-4 min-[390px]:p-6 mb-6 border border-gray-800 zeno-card-in">
          <h2 className="text-xl font-bold text-white mb-1 break-words">{steps[step].title}</h2>
          <p className="text-gray-400 text-sm mb-6">{steps[step].subtitle}</p>

          {step === 0 && (
            <div>
              <label className="text-gray-300 text-sm font-bold mb-2 block">Your call sign (first name)</label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Alex"
                className="w-full min-w-0 bg-gray-800 border border-gray-700 rounded-full px-5 py-3.5 min-h-[56px] text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 text-lg font-bold"
                autoFocus
              />
              <p className="text-gray-400 text-xs mt-3">Your information stays private — synced only to your own account.</p>
            </div>
          )}

          {step === 1 && (
            <div>
              <p className="text-gray-400 text-xs mb-3">Select all that apply</p>
              <div className="grid grid-cols-1 gap-2">
                {SUBSTANCES.map(s => {
                  const substances = form.substance ? form.substance.split(', ') : [];
                  const isSelected = substances.includes(s);
                  return (
                    <button
                      key={s}
                      aria-pressed={isSelected}
                      onClick={() => {
                        if (isSelected) {
                          const updated = substances.filter(sub => sub !== s).join(', ');
                          setForm(f => ({ ...f, substance: updated }));
                        } else {
                          const updated = [...substances, s].join(', ');
                          setForm(f => ({ ...f, substance: updated }));
                        }
                      }}
                      className={`flex items-center justify-between gap-2 text-left min-h-[52px] px-4 sm:px-5 py-3 rounded-full border transition-all active:scale-[0.98] ${
                        isSelected
                          ? 'border-cyan-300 bg-cyan-400 text-[#102A43] font-extrabold shadow-[0_0_16px_rgba(103,215,232,.4)]'
                          : 'border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-600'
                      }`}
                    >
                      <span className="text-sm font-medium min-w-0 break-words">{s}</span>
                      {isSelected && <Check className="w-4 h-4 flex-shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="text-gray-300 text-sm font-medium mb-2 block">Date</label>
                <input
                  type="date"
                  value={form.sobrietyDate}
                  max={new Date().toISOString().split('T')[0]}
                  onChange={e => setForm(f => ({ ...f, sobrietyDate: e.target.value }))}
                  className="w-full min-w-0 max-w-full bg-gray-800 border border-gray-700 rounded-full px-5 py-3.5 min-h-[52px] text-white focus:outline-none focus:border-cyan-400 text-base"
                />
              </div>
              <div>
                <label className="text-gray-300 text-sm font-medium mb-2 block">Time (optional)</label>
                <input
                  type="time"
                  value={form.sobrietyTime}
                  onChange={e => setForm(f => ({ ...f, sobrietyTime: e.target.value }))}
                  className="w-full min-w-0 max-w-full bg-gray-800 border border-gray-700 rounded-full px-5 py-3.5 min-h-[52px] text-white focus:outline-none focus:border-cyan-400 text-base"
                />
              </div>
              <p className="text-gray-400 text-xs">If you're not sure of the exact time, leave it at midnight.</p>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="text-gray-300 text-sm font-medium mb-2 block">
                  Estimated daily spending on your substance ($) — a rough guess is fine
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg">$</span>
                  <input
                    type="number" inputMode="decimal"
                    value={form.dailyCost}
                    onChange={e => setForm(f => ({ ...f, dailyCost: e.target.value }))}
                    className="w-full min-w-0 bg-gray-800 border border-gray-700 rounded-full pl-9 pr-5 py-3.5 min-h-[56px] text-white focus:outline-none focus:border-cyan-400 text-lg"
                    min="0"
                    step="1"
                  />
                </div>
              </div>
              <div className="bg-yellow-400/10 border border-yellow-400/30 rounded-[24px] p-4">
                <p className="text-yellow-400 text-sm font-extrabold">Fuel kept aboard</p>
                <p className="text-yellow-400 text-xl min-[390px]:text-2xl font-black mt-1 break-words">
                  ${(parseFloat(form.dailyCost || 0) * 365).toLocaleString()}/year
                </p>
                <p className="text-gray-400 text-xs mt-1">estimated savings per year in orbit</p>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="grid grid-cols-1 gap-2">
              {GOALS.map(g => (
                <button
                  key={g.id}
                  onClick={() => toggleGoal(g.id)}
                  className={`flex items-center justify-between gap-2 text-left min-h-[52px] px-4 sm:px-5 py-3 rounded-full border transition-all active:scale-[0.98] ${
                    form.goals.includes(g.id)
                      ? 'border-cyan-300 bg-cyan-400 text-[#102A43] font-extrabold shadow-[0_0_16px_rgba(103,215,232,.4)]'
                      : 'border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-600'
                  }`}
                >
                  <span className="text-sm font-medium min-w-0 break-words">{g.label}</span>
                  {form.goals.includes(g.id) && <Check className="w-4 h-4 flex-shrink-0" aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Navigation buttons */}
        <div className="flex flex-wrap gap-3">
          {step > 0 && (
            <button
              onClick={() => setStep(s => s - 1)}
              className="flex items-center justify-center gap-2 min-h-[52px] px-4 sm:px-5 py-3 rounded-full bg-gray-800 border border-gray-700 text-gray-200 font-bold hover:border-cyan-400/60 transition-all active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>
          )}
          <button
            onClick={step === steps.length - 1 ? handleFinish : () => setStep(s => s + 1)}
            disabled={!canProceed()}
            className={`flex-1 min-w-[10rem] flex items-center justify-center gap-2 min-h-[52px] px-4 py-3 rounded-full font-extrabold transition-all active:scale-[0.98] ${
              canProceed()
                ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                : 'bg-gray-800 text-gray-400 cursor-not-allowed'
            }`}
          >
            {step === steps.length - 1 ? (
              <>Launch my journey <Rocket className="w-4 h-4" /></>
            ) : (
              <>Continue <ChevronRight className="w-4 h-4" /></>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
