'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const PROJECT_TYPES = [
  { id: 'rear_extension', label: 'Rear Extension', icon: '🏠' },
  { id: 'side_extension', label: 'Side Extension', icon: '🏘️' },
  { id: 'loft_conversion', label: 'Loft Conversion', icon: '🔺' },
  { id: 'outbuilding', label: 'Outbuilding / Garden Room', icon: '🏡' },
  { id: 'porch', label: 'Porch', icon: '🚪' },
  { id: 'driveway', label: 'Driveway / Hardstanding', icon: '🅿️' },
  { id: 'fence_wall', label: 'Fence, Wall or Gate', icon: '🧱' },
  { id: 'solar_panels', label: 'Solar Panels', icon: '☀️' },
  { id: 'change_of_use', label: 'Change of Use', icon: '🔄' },
  { id: 'other', label: 'Other Project', icon: '📋' },
];

const PROPERTY_TYPES = [
  'Detached house',
  'Semi-detached house',
  'Terraced house',
  'End-of-terrace house',
  'Bungalow',
  'Flat / Maisonette',
];

type FormData = {
  projectType: string;
  propertyType: string;
  address: string;
  isListedBuilding: string;
  isConservationArea: string;
  isArticle4: string;
  projectDescription: string;
  dimensions: string;
};

export default function Home() {
  const router = useRouter();
  const [step, setStep] = useState(0); // 0 = landing, 1 = project type, 2 = property details, 3 = project details
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<FormData>({
    projectType: '',
    propertyType: '',
    address: '',
    isListedBuilding: '',
    isConservationArea: '',
    isArticle4: '',
    projectDescription: '',
    dimensions: '',
  });

  const handleCheck = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      // Store result in sessionStorage and navigate
      sessionStorage.setItem('plancheck_result', JSON.stringify(data));
      sessionStorage.setItem('plancheck_form', JSON.stringify(form));
      router.push('/result');
    } catch (err) {
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Landing
  if (step === 0) {
    return (
      <div className="min-h-screen">
        {/* Header */}
        <header className="border-b bg-white sticky top-0 z-10">
          <div className="max-w-5xl mx-auto px-4 py-3 md:py-4 flex items-center justify-between">
            <LogoWithText />
            <span className="hidden sm:inline text-sm text-gray-500">AI Planning Permission Assessment</span>
          </div>
        </header>

        {/* Hero */}
        <section className="bg-gradient-to-b from-brand-50 to-white py-12 md:py-20 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4 md:mb-6">
              Do I Need Planning Permission?
            </h1>
            <p className="text-base md:text-xl text-gray-600 mb-6 md:mb-8 max-w-2xl mx-auto">
              Get an instant AI-powered assessment of whether your building project needs
              planning permission. Based on UK Permitted Development rights (GPDO 2015).
            </p>
            <button
              onClick={() => setStep(1)}
              className="bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white px-6 md:px-8 py-3 md:py-4 rounded-xl text-base md:text-lg font-semibold transition-colors shadow-lg shadow-brand-600/20 w-full md:w-auto min-h-12"
            >
              Check My Project — Free
            </button>
            <p className="mt-3 md:mt-4 text-xs md:text-sm text-gray-500">
              Basic check is free. Detailed report with GPDO references available for £4.99.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section className="py-10 md:py-16 px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-8 md:mb-12">How It Works</h2>
            <div className="grid md:grid-cols-3 gap-6 md:gap-8">
              {[
                { num: '1', title: 'Describe Your Project', desc: 'Tell us what you want to build — extension, loft conversion, outbuilding, or other work.' },
                { num: '2', title: 'Property Details', desc: 'A few quick questions about your property type, location, and any special designations.' },
                { num: '3', title: 'Get Your Assessment', desc: 'Our AI analyses your project against UK Permitted Development rules and gives you a clear answer.' },
              ].map((item) => (
                <div key={item.num} className="text-center">
                  <div className="w-12 h-12 bg-brand-100 text-brand-700 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                    {item.num}
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                  <p className="text-gray-600">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* What you get */}
        <section className="py-10 md:py-16 px-4 bg-gray-50">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-8 md:mb-12">What You Get</h2>
            <div className="grid md:grid-cols-2 gap-6 md:gap-8">
              <div className="bg-white rounded-2xl p-6 md:p-8 border">
                <div className="text-sm font-semibold text-brand-600 mb-2">FREE</div>
                <h3 className="text-xl font-bold mb-4">Basic Assessment</h3>
                <ul className="space-y-3 text-gray-600">
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Yes / No / Maybe verdict</li>
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Brief explanation of why</li>
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Key conditions to be aware of</li>
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Instant result</li>
                </ul>
              </div>
              <div className="bg-white rounded-2xl p-6 md:p-8 border-2 border-brand-500 relative">
                <div className="absolute -top-3 right-4 bg-brand-600 text-white text-xs px-3 py-1 rounded-full">RECOMMENDED</div>
                <div className="text-sm font-semibold text-brand-600 mb-2">£4.99</div>
                <h3 className="text-xl font-bold mb-4">Detailed Report</h3>
                <ul className="space-y-3 text-gray-600">
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Everything in Basic, plus:</li>
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Specific GPDO class references</li>
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Exact measurements and limits</li>
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Full list of conditions</li>
                  <li className="flex gap-2"><span className="text-green-500">✓</span> What to do next (step-by-step)</li>
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Downloadable PDF report</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Disclaimer */}
        <section className="py-8 md:py-12 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-xs md:text-sm text-gray-400">
              PlanCheck provides guidance based on the General Permitted Development Order (England) 2015 as amended.
              This is not formal legal or planning advice. Always confirm with your local planning authority before starting work.
              Does not cover Scotland, Wales, or Northern Ireland.
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="py-12 md:py-16 px-4 bg-brand-900 text-white">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-3 md:mb-4">Ready to check your project?</h2>
            <p className="text-sm md:text-base text-brand-100 mb-6 md:mb-8">Takes less than 2 minutes. No sign-up required.</p>
            <button
              onClick={() => setStep(1)}
              className="bg-white text-brand-900 px-6 md:px-8 py-3 md:py-4 rounded-xl text-base md:text-lg font-semibold hover:bg-brand-50 active:bg-gray-100 transition-colors w-full md:w-auto min-h-12"
            >
              Start Free Check
            </button>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 px-4 text-center text-sm text-gray-400">
          <p>© 2026 PlanCheck. All rights reserved.</p>
        </footer>
      </div>
    );
  }

  // Step 1: Project type
  if (step === 1) {
    return (
      <FormShell step={1} totalSteps={3} title="What type of project are you planning?" onBack={() => setStep(0)}>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
          {PROJECT_TYPES.map((pt) => (
            <button
              key={pt.id}
              onClick={() => { setForm({ ...form, projectType: pt.id }); setStep(2); }}
              className={`p-3 md:p-4 rounded-xl border-2 text-left hover:border-brand-500 hover:bg-brand-50 transition-colors min-h-24 md:min-h-28 flex flex-col justify-center ${
                form.projectType === pt.id ? 'border-brand-500 bg-brand-50' : 'border-gray-200'
              }`}
            >
              <div className="text-3xl md:text-4xl mb-2">{pt.icon}</div>
              <div className="text-xs md:text-sm font-medium leading-tight">{pt.label}</div>
            </button>
          ))}
        </div>
      </FormShell>
    );
  }

  // Step 2: Property details
  if (step === 2) {
    return (
      <FormShell step={2} totalSteps={3} title="Tell us about your property" onBack={() => setStep(1)}>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Full property address (including postcode)
            </label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="e.g. 42 High Street, Anytown, AB12 3CD"
              className="w-full p-3 md:p-4 border rounded-xl text-sm md:text-base focus:ring-2 focus:ring-brand-500 focus:border-brand-500 min-h-12"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Property type</label>
            <div className="grid grid-cols-2 gap-2 md:gap-3">
              {PROPERTY_TYPES.map((pt) => (
                <button
                  key={pt}
                  onClick={() => setForm({ ...form, propertyType: pt })}
                  className={`p-3 md:p-4 rounded-lg border-2 text-xs md:text-sm text-left transition-colors min-h-12 md:min-h-14 flex items-center justify-center ${
                    form.propertyType === pt ? 'border-brand-500 bg-brand-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {pt}
                </button>
              ))}
            </div>
          </div>

          <YesNoQuestion
            label="Is your property a Listed Building?"
            value={form.isListedBuilding}
            onChange={(v) => setForm({ ...form, isListedBuilding: v })}
          />

          <YesNoQuestion
            label="Is your property in a Conservation Area?"
            value={form.isConservationArea}
            onChange={(v) => setForm({ ...form, isConservationArea: v })}
          />

          <YesNoQuestion
            label="Is your property subject to an Article 4 Direction? (if unsure, select 'Not sure')"
            value={form.isArticle4}
            onChange={(v) => setForm({ ...form, isArticle4: v })}
            showUnsure
          />

          <button
            onClick={() => setStep(3)}
            disabled={!form.address || !form.propertyType || !form.isListedBuilding || !form.isConservationArea}
            className="w-full bg-brand-600 hover:bg-brand-700 active:bg-brand-800 disabled:bg-gray-300 text-white py-3 md:py-4 rounded-xl font-semibold transition-colors min-h-12"
          >
            Continue
          </button>
        </div>
      </FormShell>
    );
  }

  // Step 3: Project details
  if (step === 3) {
    return (
      <FormShell step={3} totalSteps={3} title="Describe your project" onBack={() => setStep(2)}>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              What are you planning to build or change?
            </label>
            <textarea
              value={form.projectDescription}
              onChange={(e) => setForm({ ...form, projectDescription: e.target.value })}
              placeholder="e.g. A single-storey rear extension to create a larger kitchen-diner, approximately 4 metres deep..."
              className="w-full p-3 md:p-4 border rounded-xl text-sm md:text-base h-32 md:h-40 resize-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Approximate dimensions (if known)
            </label>
            <input
              value={form.dimensions}
              onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
              placeholder="e.g. 4m deep x 6m wide, 3m high to eaves"
              className="w-full p-3 md:p-4 border rounded-xl text-sm md:text-base focus:ring-2 focus:ring-brand-500 focus:border-brand-500 min-h-12"
            />
          </div>

          <button
            onClick={handleCheck}
            disabled={loading || !form.projectDescription}
            className="w-full bg-brand-600 hover:bg-brand-700 active:bg-brand-800 disabled:bg-gray-300 text-white py-3 md:py-4 rounded-xl font-semibold transition-colors text-base md:text-lg min-h-12"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Analysing your project...
              </span>
            ) : (
              'Get My Free Assessment'
            )}
          </button>
        </div>
      </FormShell>
    );
  }

  return null;
}

function FormShell({ step, totalSteps, title, onBack, children }: {
  step: number; totalSteps: number; title: string; onBack: () => void; children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-2xl mx-auto px-4 py-3 md:py-4 flex items-center gap-3 md:gap-4">
          <button onClick={onBack} className="text-gray-400 hover:text-gray-600 flex-shrink-0 min-h-10 min-w-10 flex items-center justify-center">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Logo />
              <span className="font-bold text-sm md:text-base">PlanCheck</span>
            </div>
            <div className="flex gap-1">
              {Array.from({ length: totalSteps }).map((_, i) => (
                <div key={i} className={`h-1 flex-1 rounded-full ${i < step ? 'bg-brand-500' : 'bg-gray-200'}`} />
              ))}
            </div>
          </div>
          <span className="text-xs md:text-sm text-gray-400 flex-shrink-0">{step}/{totalSteps}</span>
        </div>
      </header>
      <div className="max-w-2xl mx-auto px-4 py-6 md:py-8">
        <h2 className="text-2xl md:text-3xl font-bold mb-6 md:mb-8">{title}</h2>
        {children}
      </div>
    </div>
  );
}

function YesNoQuestion({ label, value, onChange, showUnsure }: {
  label: string; value: string; onChange: (v: string) => void; showUnsure?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-3">{label}</label>
      <div className="flex gap-2 flex-wrap md:flex-nowrap">
        {['Yes', 'No', ...(showUnsure ? ['Not sure'] : [])].map((opt) => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={`px-3 md:px-4 py-2 md:py-3 rounded-lg border-2 text-xs md:text-sm font-medium transition-colors flex-1 md:flex-none min-h-10 ${
              value === opt ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

function Logo() {
  return (
    <svg className="w-6 h-6" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Outer shape - blueprint style square */}
      <rect x="2" y="2" width="28" height="28" rx="6" fill="#0284c7" />

      {/* Blueprint grid lines */}
      <line x1="8" y1="2" x2="8" y2="30" stroke="white" strokeWidth="0.5" opacity="0.3" />
      <line x1="14" y1="2" x2="14" y2="30" stroke="white" strokeWidth="0.5" opacity="0.3" />
      <line x1="20" y1="2" x2="20" y2="30" stroke="white" strokeWidth="0.5" opacity="0.3" />
      <line x1="26" y1="2" x2="26" y2="30" stroke="white" strokeWidth="0.5" opacity="0.3" />
      <line x1="2" y1="8" x2="30" y2="8" stroke="white" strokeWidth="0.5" opacity="0.3" />
      <line x1="2" y1="14" x2="30" y2="14" stroke="white" strokeWidth="0.5" opacity="0.3" />
      <line x1="2" y1="20" x2="30" y2="20" stroke="white" strokeWidth="0.5" opacity="0.3" />
      <line x1="2" y1="26" x2="30" y2="26" stroke="white" strokeWidth="0.5" opacity="0.3" />

      {/* Building plan - simple architectural shape */}
      <g transform="translate(10, 9)">
        {/* Outer rectangle (building outline) */}
        <rect x="0" y="0" width="12" height="14" stroke="white" strokeWidth="1.5" fill="none" />

        {/* Interior divisions */}
        <line x1="6" y1="0" x2="6" y2="14" stroke="white" strokeWidth="1" opacity="0.6" />
        <line x1="0" y1="7" x2="12" y2="7" stroke="white" strokeWidth="1" opacity="0.6" />

        {/* Door symbol */}
        <rect x="4.5" y="13" width="3" height="1" fill="white" />
      </g>
    </svg>
  );
}

function LogoWithText() {
  return (
    <div className="flex items-center gap-2">
      <Logo />
      <span className="font-bold text-lg md:text-xl">PlanCheck</span>
    </div>
  );
}
