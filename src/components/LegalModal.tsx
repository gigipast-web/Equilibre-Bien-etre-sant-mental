import React from 'react';
import { X, Shield, FileText, ExternalLink } from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';

export type LegalDocType = 'privacy' | 'terms';

interface LegalModalProps {
  doc: LegalDocType | null;
  onClose: () => void;
  t: TranslationStrings;
}

export const LegalModal: React.FC<LegalModalProps> = ({ doc, onClose, t }) => {
  if (!doc) return null;

  const isPrivacy = doc === 'privacy';
  const externalPath = isPrivacy ? '/privacy.html' : '/terms.html';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 animate-fade-in">
      <div className="w-full max-w-lg max-h-[85vh] bg-white rounded-[32px] border border-white shadow-2xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-[#FFF9F2]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-sky-100 text-[#0369A1] shrink-0">
              {isPrivacy ? <Shield className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
            </div>
            <h3 className="font-bold text-slate-950 text-sm font-serif truncate">
              {isPrivacy ? t.privacyPolicy : t.termsOfUse}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-950 hover:bg-slate-200/70 transition-colors cursor-pointer"
            aria-label={t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-xs text-slate-800 leading-relaxed">
          <p className="text-[11px] text-slate-600 font-medium">
            Équilibre — Santé &amp; Bien-être Mental · Éditeur : <strong>L'Escapade de Jos</strong> · 01/01/2027
          </p>

          {isPrivacy ? (
            <>
              <div>
                <h4 className="font-bold text-slate-950 mb-1">1. Nature du service</h4>
                <p>
                  Équilibre est un compagnon de bien-être (suivi d'humeur, respiration, journal, défis et écoute IA). Il ne remplace jamais un professionnel de santé.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-slate-950 mb-1">2. Données stockées localement</h4>
                <p>
                  Votre profil, vos humeurs, votre journal intime (protégeable par code PIN), vos défis et vos contacts d'urgence restent enregistrés localement sur votre appareil.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-slate-950 mb-1">3. Assistant IA &amp; Google Play</h4>
                <p>
                  Vos messages envoyés à MindFlow sont transmis au serveur pour générer une réponse bienveillante, sans conservation permanente. Les paiements d'abonnement sont traités exclusivement par Google Play Store.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-slate-950 mb-1">4. Export &amp; suppression (RGPD)</h4>
                <p>
                  Depuis <strong>Profil &amp; Paramètres</strong>, vous pouvez exporter votre sauvegarde JSON, l'importer sur un autre appareil ou supprimer toutes vos données locales en un clic.
                </p>
              </div>
            </>
          ) : (
            <>
              <div>
                <h4 className="font-bold text-slate-950 mb-1">1. Avertissement médical</h4>
                <p>
                  Équilibre ne fournit ni diagnostic ni traitement médical. En cas d'urgence, utilisez le bouton <strong>SOS</strong> (3114 en France, 988 Canada/USA, 112 Europe).
                </p>
              </div>
              <div>
                <h4 className="font-bold text-slate-950 mb-1">2. Abonnements Équilibre PRO</h4>
                <p>
                  Formules <strong>Mensuelle</strong> (4,99 €/mois, <code>equilibre_pro_monthly</code>) et <strong>Annuelle</strong> (39,99 €/an, <code>equilibre_pro_yearly</code>) via Google Play Store, avec essai gratuit de 30 jours si éligible. Renouvellement automatique annulable à tout moment depuis votre compte Google Play.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-slate-950 mb-1">3. Propriété intellectuelle</h4>
                <p>
                  Le nom, le logo, l'interface et les contenus originaux d'Équilibre appartiennent à <strong>L'Escapade de Jos</strong>.
                </p>
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <a
            href={externalPath}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#0369A1] hover:underline flex items-center gap-1"
          >
            <span>Version web</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
