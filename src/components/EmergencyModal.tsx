import React, { useState, useEffect } from 'react';
import { X, PhoneCall, ShieldAlert, Heart, Plus, Trash2, CheckCircle2, Globe, ExternalLink } from 'lucide-react';
import { EMERGENCY_COUNTRIES } from '../data/initialData';
import { EmergencyContact } from '../types';
import { TranslationStrings } from '../i18n/translations';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  contacts: EmergencyContact[];
  onAddContact: (contact: EmergencyContact) => void;
  onDeleteContact: (id: string) => void;
  onSelectBreathing?: () => void;
  t: TranslationStrings;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({
  isOpen,
  onClose,
  contacts,
  onAddContact,
  onDeleteContact,
  onSelectBreathing,
  t,
}) => {
  const [activeTab, setActiveTab] = useState<'lines' | 'grounding' | 'contacts'>('lines');
  const [selectedCountry, setSelectedCountry] = useState<string>(() => {
    return localStorage.getItem('equilibre_emergency_country') || 'FR';
  });

  useEffect(() => {
    localStorage.setItem('equilibre_emergency_country', selectedCountry);
  }, [selectedCountry]);

  const currentCountry = EMERGENCY_COUNTRIES.find(c => c.code === selectedCountry) || EMERGENCY_COUNTRIES[0];

  // Grounding technique 5-4-3-2-1 state
  const [groundingStep, setGroundingStep] = useState(0);
  const groundingSteps = [
    { title: '👀 5 choses que vous VOYEZ', desc: 'Fixez 5 objets autour de vous (une lampe, un tableau, votre montre, etc.)' },
    { title: '✋ 4 choses que vous TOUCHAEZ', desc: 'Ressentez la texture de vos vêtements, la fraicheur d\'un mur, vos pieds sur le sol' },
    { title: '👂 3 sons que vous ENTENDEZ', desc: 'Écoutez le vent, les bruits lointains, ou le battement de votre propre cœur' },
    { title: '👃 2 odeurs que vous SENTEZ', desc: 'Humez l\'air ambiant, l\'odeur d\'un tissu ou votre parfum' },
    { title: '👅 1 sensation ou goût AGRÉABLE', desc: 'Prenez conscience du goût dans votre bouche ou ressentez la fraîcheur de l\'air sur votre langue' },
  ];

  // New contact form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactRelation, setNewContactRelation] = useState('');

  if (!isOpen) return null;

  const handleCreateContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName || !newContactPhone) return;
    onAddContact({
      id: Date.now().toString(),
      name: newContactName,
      phone: newContactPhone,
      relationship: newContactRelation || 'Proche de confiance',
    });
    setNewContactName('');
    setNewContactPhone('');
    setNewContactRelation('');
    setShowAddForm(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-rose-100">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-rose-500 via-rose-600 to-pink-600 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/20 rounded-2xl backdrop-blur-md">
              <ShieldAlert className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-lg leading-tight">{t.sosTitle}</h2>
              <p className="text-xs text-rose-100 font-medium">{t.sosSubtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Disclaimer Banner */}
        <div className="bg-rose-50 px-5 py-3 border-b border-rose-100 text-xs text-rose-900 leading-relaxed flex items-start gap-2.5">
          <Heart className="w-4 h-4 text-rose-500 shrink-0 mt-0.5 fill-rose-100" />
          <p>
            En cas de crise ou d'idées suicidaires, contactez immédiatement les services d'urgence ou un professionnel qualifié. L'application offre un soutien complémentaire mais ne remplace pas un avis médical.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 p-1.5 gap-1 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('lines')}
            className={`flex-1 py-2 rounded-xl transition-all ${
              activeTab === 'lines' ? 'bg-white text-rose-700 shadow-xs font-bold' : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            {t.sosLinesTab}
          </button>
          <button
            onClick={() => setActiveTab('grounding')}
            className={`flex-1 py-2 rounded-xl transition-all ${
              activeTab === 'grounding' ? 'bg-white text-rose-700 shadow-xs font-bold' : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            {t.sosGroundingTab}
          </button>
          <button
            onClick={() => setActiveTab('contacts')}
            className={`flex-1 py-2 rounded-xl transition-all ${
              activeTab === 'contacts' ? 'bg-white text-rose-700 shadow-xs font-bold' : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            {t.sosContactsTab} ({contacts.length})
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          
          {/* TAB 1: Emergency Services */}
          {activeTab === 'lines' && (
            <div className="space-y-3">
              {/* Country Selector */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <label htmlFor="emergency-country-select" className="text-xs font-bold text-slate-700 flex items-center gap-1.5 shrink-0">
                  <Globe className="w-4 h-4 text-[#0369A1]" />
                  <span>{t.sosCountryLabel}</span>
                </label>
                <select
                  id="emergency-country-select"
                  value={selectedCountry}
                  onChange={(e) => setSelectedCountry(e.target.value)}
                  className="text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0369A1] cursor-pointer max-w-[220px] w-full"
                >
                  {EMERGENCY_COUNTRIES.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.flag} {country.name}
                    </option>
                  ))}
                </select>
              </div>

              {currentCountry.services.map((serv, i) => (
                <div
                  key={`${currentCountry.code}-${i}`}
                  className="p-4 rounded-2xl bg-white border border-slate-100 hover:border-rose-200 shadow-2xs transition-all flex items-center justify-between gap-3"
                >
                  <div className="space-y-1 pr-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-950 text-sm">{serv.name}</span>
                      <span className="bg-rose-100 text-rose-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {serv.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-normal">{serv.description}</p>
                  </div>
                  <a
                    href={`tel:${serv.phone.replace(/\s+/g, '')}`}
                    className="bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl flex items-center gap-1.5 shrink-0 shadow-sm transition-all"
                  >
                    <PhoneCall className="w-4 h-4" />
                    <span>{serv.phone}</span>
                  </a>
                </div>
              ))}

              {/* Global Directory Card */}
              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-slate-800">
                    Votre pays n'est pas dans la liste ?
                  </p>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    Consultez l'annuaire mondial gratuit et confidentiel pour plus de 130 pays.
                  </p>
                </div>
                <a
                  href="https://findahelpline.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#0369A1] hover:bg-sky-800 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl flex items-center gap-1.5 shrink-0 shadow-xs transition-colors"
                >
                  <span>Find A Helpline</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* TAB 2: Grounding Exercise 5-4-3-2-1 */}
          {activeTab === 'grounding' && (
            <div className="space-y-4">
              <div className="bg-sky-50 border border-sky-100 p-4 rounded-2xl text-xs text-sky-900">
                <h3 className="font-bold text-sky-800 mb-1">Technique d'ancrage 5-4-3-2-1</h3>
                <p>Cet exercice ramène doucement votre attention sur le moment présent et diminue l'hyperactivation anxieuse.</p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
                <span className="text-3xl font-extrabold text-sky-600 font-serif">
                  Étape {groundingStep + 1} / 5
                </span>
                <h4 className="font-bold text-slate-800 text-base">
                  {groundingSteps[groundingStep].title}
                </h4>
                <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                  {groundingSteps[groundingStep].desc}
                </p>

                <div className="pt-2 flex items-center justify-center gap-3">
                  {groundingStep > 0 && (
                    <button
                      onClick={() => setGroundingStep(s => s - 1)}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 cursor-pointer"
                    >
                      Précédent
                    </button>
                  )}
                  {groundingStep < 4 ? (
                    <button
                      onClick={() => setGroundingStep(s => s + 1)}
                      className="px-5 py-2.5 text-xs font-bold text-white bg-sky-700 hover:bg-sky-800 rounded-xl shadow-xs transition-colors cursor-pointer"
                    >
                      Étape suivante →
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-center gap-1.5 text-emerald-600 font-bold text-xs">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Exercice d'ancrage terminé !</span>
                      </div>
                      <button
                        onClick={() => {
                          onClose();
                          if (onSelectBreathing) onSelectBreathing();
                        }}
                        className="px-4 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl cursor-pointer"
                      >
                        Poursuivre avec la respiration 4-7-8
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Personal Trusted Contacts */}
          {activeTab === 'contacts' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-700">Vos proches de confiance enregistrés</h3>
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{showAddForm ? 'Annuler' : 'Ajouter un proche'}</span>
                </button>
              </div>

              {showAddForm && (
                <form onSubmit={handleCreateContact} className="p-3.5 bg-rose-50/60 border border-rose-200 rounded-2xl space-y-2.5">
                  <input
                    type="text"
                    placeholder="Nom complet (ex: Marie Dupont)"
                    value={newContactName}
                    onChange={(e) => setNewContactName(e.target.value)}
                    required
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white"
                  />
                  <input
                    type="tel"
                    placeholder="Numéro de téléphone"
                    value={newContactPhone}
                    onChange={(e) => setNewContactPhone(e.target.value)}
                    required
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Lien (Ami, Maman, Thérapeute...)"
                    value={newContactRelation}
                    onChange={(e) => setNewContactRelation(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white"
                  />
                  <button
                    type="submit"
                    className="w-full bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold py-2 rounded-xl cursor-pointer"
                  >
                    Enregistrer ce contact
                  </button>
                </form>
              )}

              {contacts.length === 0 ? (
                <p className="text-xs text-slate-700 italic text-center py-4">
                  Aucun contact enregistré. Ajoutez un proche pour pouvoir l'appeler rapidement en cas de besoin.
                </p>
              ) : (
                contacts.map((c) => (
                  <div key={c.id} className="p-3.5 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-3">
                    <div>
                      <h4 className="font-bold text-slate-950 text-xs">{c.name}</h4>
                      <p className="text-[11px] text-slate-700 font-medium">{c.relationship} • {c.phone}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={`tel:${c.phone}`}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>Appeler</span>
                      </a>
                      <button
                        onClick={() => onDeleteContact(c.id)}
                        className="p-1.5 text-slate-600 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 cursor-pointer"
          >
            {t.close}
          </button>
        </div>

      </div>
    </div>
  );
};
