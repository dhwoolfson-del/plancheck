'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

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
  postcode: string;
  propertyType: string;
  isListedBuilding: string;
  isConservationArea: string;
  isArticle4: string;
  projectDescription: string;
  dimensions: string;
  constraints?: any;
  borough?: string;
  lat?: number;
  lng?: number;
};

type ConstraintData = {
  postcode: string;
  borough: string;
  lat: number;
  lng: number;
  constraints: {
    floodZones: any[];
    conservationAreas: any[];
    article4Directions: any[];
    listedBuildings: any[];
  };
  detected: {
    inFloodZone: boolean;
    inConservationArea: boolean;
    article4Applies: boolean;
    nearbyListed: boolean;
  };
};

export default function Home() {
  const router = useRouter();
  const [step, setStep] = useState(0); // 0 = landing, 1 = project type, 2 = postcode, 3 = property details, 4 = project details
  const [loading, setLoading] = useState(false);
  const [constraintChecking, setConstraintChecking] = useState(false);
  const [form, setForm] = useState<FormData>({
    projectType: '',
    postcode: '',
    propertyType: '',
    isListedBuilding: '',
    isConservationArea: '',
    isArticle4: '',
    projectDescription: '',
    dimensions: '',
  });
  const [constraintData, setConstraintData] = useState<ConstraintData | null>(null);
  const [constraintError, setConstraintError] = useState('');

  const handleCheckConstraints = async () => {
    if (!form.postcode) {
      setConstraintError('Please enter a postcode');
      return;
    }

    setConstraintChecking(true);
    setConstraintError('');

    try {
      const res = await fetch('/api/constraints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postcode: form.postcode }),
      });

      if (!res.ok) {
        const error = await res.json();
        setConstraintError(error.error || 'Postcode not found. Please try again.');
        return;
      }

      const data: ConstraintData = await res.json();
      setConstraintData(data);

      // Auto-fill the form with detected constraints
      const newForm = { ...form, borough: data.borough, lat: data.lat, lng: data.lng };

      if (data.detected.inFloodZone) {
        newForm.isArticle4 = 'Yes'; // Flood zones often restrict PD
      }
      if (data.detected.inConservationArea) {
        newForm.isConservationArea = 'Yes';
      }
      if (data.detected.article4Applies) {
        newForm.isArticle4 = 'Yes';
      }
      if (data.detected.nearbyListed) {
        // Just flag it - don't assume it's their property
        newForm.isListedBuilding = 'No';
      }

      setForm(newForm);
      setStep(3);
    } catch (err) {
      setConstraintError('Something went wrong. Please try again.');
    } finally {
      setConstraintChecking(false);
    }
  };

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
      sessionStorage.setItem('plancheck_constraints', JSON.stringify(constraintData));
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
          <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 3L3 14h4v13h18V14h4L16 3z" fill="#2D6A4F"/>
                <path d="M12 19l3 3 6-7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
              </svg>
              <span className="font-bold text-xl">PlanCheck</span>
            </div>
            <div className="flex items-center gap-6">
              <Link href="/blog" className="text-gray-700 hover:text-green-700 transition font-medium hidden md:block">
                Blog
              </Link>
              <span className="text-sm text-gray-500 hidden md:block">Planning Permission Assessment</span>
            </div>
          </div>
        </header>

        {/* Hero */}
        <section className="relative bg-gradient-to-b from-brand-50 to-white py-20 px-4 overflow-hidden">
          <div className="hero-pattern" />
          <div className="max-w-3xl mx-auto text-center relative z-10">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Get Honest Planning Advice
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Know your options before you spend money on an architect. Impartial guidance from someone who'll tell you what others won't.
            </p>
            <button
              onClick={() => setStep(1)}
              className="bg-brand-600 hover:bg-brand-700 text-white px-8 py-4 rounded-xl text-lg font-semibold transition-colors shadow-lg shadow-brand-600/20"
            >
              Check My Project — Free
            </button>
            <p className="mt-4 text-sm text-gray-500">
              Free instant check. Comprehensive report for £79.
            </p>

            {/* Hero illustration */}
            <div className="mt-12 max-w-2xl mx-auto opacity-20">
              <svg viewBox="0 0 800 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full text-brand-700">
                <rect x="50" y="80" width="80" height="120" fill="currentColor" opacity="0.3"/>
                <polygon points="50,80 90,40 130,80" fill="currentColor" opacity="0.4"/>
                <rect x="70" y="130" width="20" height="40" rx="2" fill="currentColor" opacity="0.2"/>
                <rect x="100" y="100" width="15" height="15" rx="1" fill="currentColor" opacity="0.2"/>
                <rect x="160" y="60" width="100" height="140" fill="currentColor" opacity="0.3"/>
                <rect x="175" y="75" width="20" height="20" rx="1" fill="currentColor" opacity="0.15"/>
                <rect x="205" y="75" width="20" height="20" rx="1" fill="currentColor" opacity="0.15"/>
                <rect x="175" y="105" width="20" height="20" rx="1" fill="currentColor" opacity="0.15"/>
                <rect x="205" y="105" width="20" height="20" rx="1" fill="currentColor" opacity="0.15"/>
                <rect x="195" y="155" width="25" height="45" rx="2" fill="currentColor" opacity="0.2"/>
                <rect x="290" y="100" width="70" height="100" fill="currentColor" opacity="0.3"/>
                <polygon points="290,100 325,65 360,100" fill="currentColor" opacity="0.4"/>
                <rect x="310" y="130" width="20" height="40" rx="2" fill="currentColor" opacity="0.2"/>
                <rect x="390" y="50" width="120" height="150" fill="currentColor" opacity="0.25"/>
                <rect x="405" y="65" width="18" height="18" rx="1" fill="currentColor" opacity="0.15"/>
                <rect x="435" y="65" width="18" height="18" rx="1" fill="currentColor" opacity="0.15"/>
                <rect x="465" y="65" width="18" height="18" rx="1" fill="currentColor" opacity="0.15"/>
                <rect x="405" y="95" width="18" height="18" rx="1" fill="currentColor" opacity="0.15"/>
                <rect x="435" y="95" width="18" height="18" rx="1" fill="currentColor" opacity="0.15"/>
                <rect x="465" y="95" width="18" height="18" rx="1" fill="currentColor" opacity="0.15"/>
                <rect x="430" y="155" width="30" height="45" rx="2" fill="currentColor" opacity="0.2"/>
                <rect x="540" y="90" width="80" height="110" fill="currentColor" opacity="0.3"/>
                <polygon points="540,90 580,55 620,90" fill="currentColor" opacity="0.4"/>
                <rect x="555" y="115" width="15" height="15" rx="1" fill="currentColor" opacity="0.2"/>
                <rect x="585" y="115" width="15" height="15" rx="1" fill="currentColor" opacity="0.2"/>
                <rect x="565" y="155" width="20" height="45" rx="2" fill="currentColor" opacity="0.2"/>
                <rect x="650" y="70" width="90" height="130" fill="currentColor" opacity="0.3"/>
                <rect x="665" y="85" width="18" height="18" rx="1" fill="currentColor" opacity="0.15"/>
                <rect x="695" y="85" width="18" height="18" rx="1" fill="currentColor" opacity="0.15"/>
                <rect x="665" y="115" width="18" height="18" rx="1" fill="currentColor" opacity="0.15"/>
                <rect x="695" y="115" width="18" height="18" rx="1" fill="currentColor" opacity="0.15"/>
                <rect x="680" y="155" width="25" height="45" rx="2" fill="currentColor" opacity="0.2"/>
              </svg>
            </div>

            {/* Trust badges */}
            <div className="mt-8 flex items-center justify-center gap-6 text-sm text-gray-500">
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                UK government data
              </span>
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                Instant results
              </span>
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                No sign-up required
              </span>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-16 px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-12">How It Works</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { num: '1', title: 'Tell Us Your Plan', desc: 'Extension, conversion, loft, outbuilding — whatever you want to do. We just need the basics.' },
                { num: '2', title: 'We Analyse Your Property', desc: 'We check constraints, review what got approved nearby, and apply 1.5M+ real planning decisions to your situation.' },
                { num: '3', title: 'Get Honest Guidance', desc: 'Know which route is actually best for you — not which one makes money for consultants. Includes trade-offs and what you really need.' },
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
        <section className="py-16 px-4 bg-gray-50">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-12">Free vs Comprehensive Report</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white rounded-2xl p-8 border">
                <div className="text-sm font-semibold text-brand-600 mb-2">FREE</div>
                <h3 className="text-xl font-bold mb-4">Quick Check</h3>
                <ul className="space-y-3 text-gray-600">
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Do you need permission? (yes/no/maybe)</li>
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Which route to pursue</li>
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Key risks for your project</li>
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Results in under 2 minutes</li>
                </ul>
              </div>
              <div className="bg-white rounded-2xl p-8 border-2 border-brand-500 relative">
                <div className="absolute -top-3 right-4 bg-brand-600 text-white text-xs px-3 py-1 rounded-full">RECOMMENDED</div>
                <div className="text-sm font-semibold text-brand-600 mb-2">£79</div>
                <h3 className="text-xl font-bold mb-4">Comprehensive Report</h3>
                <ul className="space-y-3 text-gray-600">
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Honest route assessment (PD vs planning vs other)</li>
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Design trade-offs explained</li>
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Site constraints and real impact</li>
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Professionals you actually need</li>
                  <li className="flex gap-2"><span className="text-green-500">✓</span> Realistic costs, timeline, and risks</li>
                  <li className="flex gap-2"><span className="text-green-500">✓</span> What architects won't tell you</li>
                  <li className="flex gap-2"><span className="text-green-500">✓</span> PDF you can share with builders or architects</li>
                </ul>
              </div>
            </div>
            <div className="mt-8 bg-blue-50 rounded-xl p-6 border border-blue-200">
              <p className="text-blue-900"><strong>Built on 1.5M+ real planning decisions</strong> from UK government data. Not a generic template — analysis specific to your property, location, and project type.</p>
            </div>
          </div>
        </section>

        {/* Disclaimer */}
        <section className="py-12 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-sm text-gray-400">
              PlanCheck provides guidance based on current UK planning rules for England.
              This is not formal legal or planning advice. Always confirm with your local council before starting work.
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 px-4 bg-brand-900 text-white">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-4">Check before you build</h2>
            <p className="text-brand-100 mb-8">2 minutes now could save you thousands later.</p>
            <button
              onClick={() => setStep(1)}
              className="bg-white text-brand-900 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-brand-50 transition-colors"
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
      <FormShell step={1} totalSteps={4} title="What type of project are you planning?" onBack={() => setStep(0)}>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {PROJECT_TYPES.map((pt) => (
            <button
              key={pt.id}
              onClick={() => { setForm({ ...form, projectType: pt.id }); setStep(2); }}
              className={`p-4 rounded-xl border-2 text-left hover:border-brand-500 hover:bg-brand-50 transition-colors ${
                form.projectType === pt.id ? 'border-brand-500 bg-brand-50' : 'border-gray-200'
              }`}
            >
              <div className="text-2xl mb-1">{pt.icon}</div>
              <div className="text-sm font-medium">{pt.label}</div>
            </button>
          ))}
        </div>
      </FormShell>
    );
  }

  // Step 2: Postcode/Address
  if (step === 2) {
    return (
      <FormShell step={2} totalSteps={4} title="Where is your property?" onBack={() => setStep(1)}>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Postcode</label>
            <div className="flex gap-2">
              <input
                value={form.postcode}
                onChange={(e) => {
                  setForm({ ...form, postcode: e.target.value });
                  setConstraintError('');
                }}
                placeholder="e.g. SW1A 1AA"
                className="flex-1 p-3 border rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              />
              <button
                onClick={handleCheckConstraints}
                disabled={constraintChecking || !form.postcode}
                className="px-4 py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-gray-300 text-white rounded-xl font-semibold transition-colors"
              >
                {constraintChecking ? '...' : 'Check'}
              </button>
            </div>
            {constraintError && <p className="text-red-600 text-sm mt-2">{constraintError}</p>}
          </div>

          {constraintData && (
            <div className="space-y-4 border-t pt-4">
              <div className="bg-brand-50 rounded-xl p-4">
                <h3 className="font-semibold text-brand-900 mb-3">Detected Constraints</h3>
                <div className="space-y-2">
                  <div className={`flex items-center gap-2 ${constraintData.detected.inFloodZone ? 'text-red-600' : 'text-green-600'}`}>
                    <span>{constraintData.detected.inFloodZone ? '⚠️' : '✓'}</span>
                    <span className="text-sm">Flood Zone: {constraintData.detected.inFloodZone ? 'YES (nearby)' : 'None detected'}</span>
                  </div>
                  <div className={`flex items-center gap-2 ${constraintData.detected.inConservationArea ? 'text-amber-600' : 'text-green-600'}`}>
                    <span>{constraintData.detected.inConservationArea ? '⚠️' : '✓'}</span>
                    <span className="text-sm">Conservation Area: {constraintData.detected.inConservationArea ? 'YES (nearby)' : 'None detected'}</span>
                  </div>
                  <div className={`flex items-center gap-2 ${constraintData.detected.article4Applies ? 'text-amber-600' : 'text-green-600'}`}>
                    <span>{constraintData.detected.article4Applies ? '⚠️' : '✓'}</span>
                    <span className="text-sm">Article 4 Direction: {constraintData.detected.article4Applies ? 'YES (nearby)' : 'None detected'}</span>
                  </div>
                  <div className={`flex items-center gap-2 ${constraintData.detected.nearbyListed ? 'text-blue-600' : 'text-green-600'}`}>
                    <span>{constraintData.detected.nearbyListed ? 'ℹ️' : '✓'}</span>
                    <span className="text-sm">Listed Buildings: {constraintData.detected.nearbyListed ? 'Nearby' : 'None nearby'}</span>
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-500">
                Borough: <span className="font-medium">{constraintData.borough}</span>
              </p>

              <button
                onClick={() => setStep(3)}
                className="w-full bg-brand-600 hover:bg-brand-700 text-white py-3 rounded-xl font-semibold transition-colors"
              >
                Continue
              </button>
            </div>
          )}
        </div>
      </FormShell>
    );
  }

  // Step 3: Property details
  if (step === 3) {
    return (
      <FormShell step={3} totalSteps={4} title="Tell us about your property" onBack={() => setStep(2)}>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Property type</label>
            <div className="grid grid-cols-2 gap-2">
              {PROPERTY_TYPES.map((pt) => (
                <button
                  key={pt}
                  onClick={() => setForm({ ...form, propertyType: pt })}
                  className={`p-3 rounded-lg border-2 text-sm text-left transition-colors ${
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
            onClick={() => setStep(4)}
            disabled={!form.propertyType || !form.isListedBuilding || !form.isConservationArea}
            className="w-full bg-brand-600 hover:bg-brand-700 disabled:bg-gray-300 text-white py-3 rounded-xl font-semibold transition-colors"
          >
            Continue
          </button>
        </div>
      </FormShell>
    );
  }

  // Step 4: Project details
  if (step === 4) {
    return (
      <FormShell step={4} totalSteps={4} title="Describe your project" onBack={() => setStep(3)}>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              What are you planning to build or change?
            </label>
            <textarea
              value={form.projectDescription}
              onChange={(e) => setForm({ ...form, projectDescription: e.target.value })}
              placeholder="e.g. A single-storey rear extension to create a larger kitchen-diner, approximately 4 metres deep..."
              className="w-full p-3 border rounded-xl text-sm h-32 resize-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Approximate dimensions (if known)
            </label>
            <input
              value={form.dimensions}
              onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
              placeholder="e.g. 4m deep x 6m wide, 3m high to eaves"
              className="w-full p-3 border rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            />
          </div>

          <button
            onClick={handleCheck}
            disabled={loading || !form.projectDescription}
            className="w-full bg-brand-600 hover:bg-brand-700 disabled:bg-gray-300 text-white py-4 rounded-xl font-semibold transition-colors text-lg"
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
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <button onClick={onBack} className="text-gray-400 hover:text-gray-600">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 3L3 14h4v13h18V14h4L16 3z" fill="#2D6A4F"/>
                <path d="M12 19l3 3 6-7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
              </svg>
              <span className="font-bold">PlanCheck</span>
            </div>
            <div className="flex gap-1">
              {Array.from({ length: totalSteps }).map((_, i) => (
                <div key={i} className={`h-1 flex-1 rounded-full ${i < step ? 'bg-brand-500' : 'bg-gray-200'}`} />
              ))}
            </div>
          </div>
          <span className="text-sm text-gray-400">Step {step}/{totalSteps}</span>
        </div>
      </header>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold mb-6">{title}</h2>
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
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <div className="flex gap-2">
        {['Yes', 'No', ...(showUnsure ? ['Not sure'] : [])].map((opt) => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-colors ${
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
