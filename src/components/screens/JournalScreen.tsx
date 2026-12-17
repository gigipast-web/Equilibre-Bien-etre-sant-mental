import React, { useState } from 'react';
import { BookOpen, Lock, Unlock, Plus, Heart, Target, Trash2, ShieldCheck, Tag, Calendar } from 'lucide-react';
import { JournalEntry, UserProfile } from '../../types';
import { TranslationStrings } from '../../i18n/translations';

interface JournalScreenProps {
  journalEntries: JournalEntry[];
  userProfile: UserProfile;
  onAddEntry: (entry: JournalEntry) => void;
  onDeleteEntry: (id: string) => void;
  onUpdatePin: (pin: string, enabled: boolean) => void;
  t: TranslationStrings;
  language: string;
}

export const JournalScreen: React.FC<JournalScreenProps> = ({
  journalEntries,
  userProfile,
  onAddEntry,
  onDeleteEntry,
  onUpdatePin,
  t,
  language,
}) => {
  const [isUnlocked, setIsUnlocked] = useState(!userProfile.pinEnabled);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState('');

  // New Journal Entry Form State
  const [showNewForm, setShowNewForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [gratitude1, setGratitude1] = useState('');
  const [gratitude2, setGratitude2] = useState('');
  const [gratitude3, setGratitude3] = useState('');
  const [goal1, setGoal1] = useState('');
  const [goal2, setGoal2] = useState('');
  const [tagInput, setTagInput] = useState('Gratitude, Calme');

  // Search
  const [searchQuery, setSearchQuery] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredPin === userProfile.pinCode || !userProfile.pinCode) {
      setIsUnlocked(true);
      setPinError('');
      setEnteredPin('');
    } else {
      setPinError('Code PIN incorrect. Veuillez réessayer.');
    }
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    const gratitudes = [gratitude1, gratitude2, gratitude3].filter(g => g.trim().length > 0);
    const goals = [goal1, goal2].filter(g => g.trim().length > 0);
    const tags = tagInput.split(',').map(t => t.trim()).filter(t => t.length > 0);

    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      date: new Date().toISOString().split('T')[0],
      title,
      content,
      gratitudes,
      goals,
      isLocked: false,
      tags,
    };

    onAddEntry(newEntry);

    // Reset Form
    setTitle('');
    setContent('');
    setGratitude1('');
    setGratitude2('');
    setGratitude3('');
    setGoal1('');
    setGoal2('');
    setShowNewForm(false);
  };

  const filteredEntries = journalEntries.filter(
    entry =>
      entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // If locked, show PIN Unlock Screen
  if (!isUnlocked && userProfile.pinEnabled) {
    return (
      <div className="p-8 bg-white/80 backdrop-blur-md rounded-[32px] border border-white shadow-xl text-center space-y-4 max-w-sm mx-auto my-12 animate-fade-in">
        <div className="w-12 h-12 rounded-2xl bg-[#DCC6E0]/40 border border-[#DCC6E0] flex items-center justify-center text-purple-900 mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-serif font-light text-slate-900 tracking-tight">Journal Protégé</h2>
        <p className="text-xs text-slate-500 font-light">Veuillez entrer votre code PIN pour déverrouiller vos pensées personnelles.</p>

        <form onSubmit={handleUnlock} className="space-y-3">
          <input
            type="password"
            maxLength={4}
            placeholder="••••"
            value={enteredPin}
            onChange={(e) => setEnteredPin(e.target.value)}
            className="w-full text-center text-xl tracking-widest font-extrabold p-3.5 rounded-2xl border border-slate-200 bg-white focus:ring-2 focus:ring-[#6EC6FF]"
          />
          {pinError && <p className="text-xs text-rose-500 font-medium">{pinError}</p>}
          <button
            type="submit"
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3.5 rounded-2xl cursor-pointer shadow-sm"
          >
            Déverrouiller
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      {/* Title & Controls */}
      <div className="flex items-center justify-between pt-1">
        <div className="bg-white/75 backdrop-blur-sm px-3 py-1.5 rounded-2xl border border-white/80">
          <h2 className="text-2xl font-serif font-semibold text-slate-950 tracking-tight">{t.journalTitle}</h2>
          <p className="text-xs text-slate-800 font-medium mt-0.5">{t.journalSubtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          {userProfile.pinEnabled && (
            <button
              onClick={() => setIsUnlocked(false)}
              className="p-2.5 rounded-xl bg-white/80 border border-slate-200 text-slate-600 hover:bg-white text-xs font-semibold flex items-center gap-1 cursor-pointer shadow-2xs"
              title="Verrouiller le journal"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={() => setShowNewForm(!showNewForm)}
            className="bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs px-4 py-2.5 rounded-2xl flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{showNewForm ? 'Fermer' : 'Nouvelle note'}</span>
          </button>
        </div>
      </div>

      {/* New Journal Entry Form */}
      {showNewForm && (
        <form onSubmit={handleSaveEntry} className="bg-white/80 backdrop-blur-md rounded-[32px] p-6 border border-white shadow-lg space-y-4 animate-slide-down">
          <h3 className="font-semibold text-slate-800 text-sm border-b border-slate-100 pb-2">
            Nouvelle entrée de journal
          </h3>

          <input
            type="text"
            placeholder="Titre de votre note (ex: Reflets du soir...)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full text-xs font-bold p-3.5 rounded-2xl border border-slate-200 bg-white focus:ring-2 focus:ring-[#6EC6FF]"
          />

          <textarea
            rows={4}
            placeholder="Écrivez vos pensées en toute liberté..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            className="w-full text-xs p-3.5 rounded-2xl border border-slate-200 bg-white focus:ring-2 focus:ring-[#6EC6FF] leading-relaxed font-serif"
          />

          {/* Gratitude Section */}
          <div className="p-4 bg-rose-50/70 rounded-2xl border border-rose-100 space-y-2">
            <label className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-200" />
              <span>3 Gratitudes du jour :</span>
            </label>
            <input
              type="text"
              placeholder="1. Une petite joie d'aujourd'hui..."
              value={gratitude1}
              onChange={(e) => setGratitude1(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-rose-200 bg-white"
            />
            <input
              type="text"
              placeholder="2. Un geste ou une personne bienveillante..."
              value={gratitude2}
              onChange={(e) => setGratitude2(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-rose-200 bg-white"
            />
            <input
              type="text"
              placeholder="3. Une fierté personnelle..."
              value={gratitude3}
              onChange={(e) => setGratitude3(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-rose-200 bg-white"
            />
          </div>

          {/* Goals Section */}
          <div className="p-4 bg-[#8BC34A]/10 rounded-2xl border border-[#8BC34A]/20 space-y-2">
            <label className="text-xs font-bold text-[#386414] flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-[#558B2F]" />
              <span>Objectifs de la journée :</span>
            </label>
            <input
              type="text"
              placeholder="1. Objectif principal..."
              value={goal1}
              onChange={(e) => setGoal1(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-[#8BC34A]/30 bg-white"
            />
            <input
              type="text"
              placeholder="2. Petit pas positif..."
              value={goal2}
              onChange={(e) => setGoal2(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-[#8BC34A]/30 bg-white"
            />
          </div>

          {/* Tags */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Mots-clés (séparés par des virgules) :</label>
            <input
              type="text"
              placeholder="Sérénité, Calme, Progrès"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-white"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3.5 rounded-2xl shadow-sm cursor-pointer"
          >
            Enregistrer dans mon journal
          </button>
        </form>
      )}

      {/* Search Input */}
      <input
        type="text"
        placeholder="Rechercher une pensée, un mot-clé..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full text-xs text-slate-900 placeholder-slate-500 font-medium p-3.5 rounded-2xl border border-white bg-white/92 backdrop-blur-md shadow-2xs focus:ring-2 focus:ring-[#0369A1]"
      />

      {/* Entries List */}
      <div className="space-y-3">
        {filteredEntries.length === 0 ? (
          <div className="p-8 text-center bg-white/90 backdrop-blur-md rounded-[32px] border border-white space-y-2">
            <BookOpen className="w-8 h-8 text-slate-500 mx-auto" />
            <p className="text-xs text-slate-700 font-medium">Aucune note trouvée dans votre journal.</p>
          </div>
        ) : (
          filteredEntries.map((entry) => (
            <div key={entry.id} className="p-6 rounded-[28px] bg-white/92 backdrop-blur-md border border-white shadow-2xs space-y-3.5 hover:border-[#0369A1]/40 transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-950 text-sm font-serif">{entry.title}</h3>
                  <span className="text-[11px] text-slate-700 font-medium flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3 h-3 text-slate-600" />
                    {new Date(entry.timestamp).toLocaleDateString(language, { weekday: 'long', day: 'numeric', month: 'long' })}
                  </span>
                </div>
                <button
                  onClick={() => onDeleteEntry(entry.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg cursor-pointer transition-colors"
                  title="Supprimer la note"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-800 leading-relaxed font-serif whitespace-pre-wrap">
                {entry.content}
              </p>

              {/* Gratitudes Box */}
              {entry.gratitudes && entry.gratitudes.length > 0 && (
                <div className="p-3.5 bg-rose-50/60 rounded-2xl border border-rose-100 space-y-1 text-xs">
                  <span className="font-bold text-rose-800 flex items-center gap-1 text-[11px]">
                    <Heart className="w-3 h-3 fill-rose-200" /> Gratitudes :
                  </span>
                  <ul className="list-disc list-inside text-[11px] text-rose-900 space-y-0.5">
                    {entry.gratitudes.map((g, idx) => (
                      <li key={idx}>{g}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Goals Box */}
              {entry.goals && entry.goals.length > 0 && (
                <div className="p-3.5 bg-[#8BC34A]/10 rounded-2xl border border-[#8BC34A]/20 space-y-1 text-xs">
                  <span className="font-bold text-[#386414] flex items-center gap-1 text-[11px]">
                    <Target className="w-3 h-3 text-[#558B2F]" /> Objectifs :
                  </span>
                  <ul className="list-disc list-inside text-[11px] text-[#2c4e10] space-y-0.5">
                    {entry.goals.map((g, idx) => (
                      <li key={idx}>{g}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Tags */}
              {entry.tags && entry.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {entry.tags.map((t, idx) => (
                    <span key={idx} className="bg-[#6EC6FF]/10 text-[#0284C7] text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
