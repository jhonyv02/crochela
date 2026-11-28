import React from 'react';
import { CheckCircle2, ArrowRight, ShieldCheck, Sparkles, BookOpen } from 'lucide-react';
import { HERO_IMAGE } from '../data/recipes';

interface ThankYouViewProps {
  onNavigate: (path: string) => void;
}

export const ThankYouView: React.FC<ThankYouViewProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FDF8FA] via-[#FAFAF8] to-white text-[#1F2421] flex flex-col justify-between">
      {/* Top bar */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-[#F3E5F5] py-4 px-4 sm:px-8 text-center">
        <span className="font-display text-xl font-bold text-[#1B5E4A]">Crochela</span>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-12 sm:py-16 text-center space-y-8">
        <div className="w-20 h-20 bg-[#1B5E4A]/10 text-[#1B5E4A] rounded-full flex items-center justify-center mx-auto shadow-sm">
          <CheckCircle2 className="w-10 h-10" aria-hidden="true" />
        </div>

        <div className="space-y-3">
          <span className="inline-block px-3 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-xs font-bold uppercase tracking-wider">
            Pagamento Aprovado com Sucesso
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2421]">
            Seu acesso à Crochela está liberado! 🎉
          </h1>
          <p className="text-base sm:text-lg text-[#575D59] max-w-xl mx-auto">
            Recebemos a confirmação do seu pagamento. Sua conta foi ativada com acesso vitalício a todas as 32 receitas, ferramentas e assistente.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#F3E5F5] p-6 sm:p-8 space-y-6 shadow-sm text-left">
          <h2 className="font-display text-xl font-bold text-[#1F2421] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#1B5E4A]" aria-hidden="true" />
            Próximos passos para começar:
          </h2>

          <ul className="space-y-4 text-sm sm:text-base text-[#575D59]">
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#1B5E4A] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                1
              </span>
              <span>
                Clique no botão abaixo para entrar diretamente na área interna do aplicativo.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#1B5E4A] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                2
              </span>
              <span>
                Escolha sua primeira peça entre as 32 receitas ou use o contador de carreiras.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#1B5E4A] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                3
              </span>
              <span>
                Enviamos os dados de acesso e comprovante para o seu e-mail cadastrado.
              </span>
            </li>
          </ul>

          <div className="pt-4 border-t border-[#F3E5F5] flex flex-col sm:flex-row items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/app')}
              className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-[#1B5E4A] text-white font-bold text-base hover:bg-[#144838] transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <span>Acessar minha Crochela agora</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-[#575D59]">
          <ShieldCheck className="w-4 h-4 text-[#1B5E4A]" aria-hidden="true" />
          <span>Compra 100% segura processada pelo Mercado Pago. Suporte disponível.</span>
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-[#575D59] border-t border-[#F3E5F5]">
        Crochela · Todos os direitos reservados
      </footer>
    </div>
  );
};
