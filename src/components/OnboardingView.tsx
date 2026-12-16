import { tr } from '../i18n';
import React from 'react';
import { ArrowRight, BookOpen, HeartHandshake, Store } from 'lucide-react';
import type { CrochetUsageGoal } from '../types/crochet';

interface OnboardingViewProps {
  userName?: string;
  onSelectGoal: (goal: CrochetUsageGoal) => void;
  onSkip: () => void;
}

const GOAL_OPTIONS: {
  id: CrochetUsageGoal;
  title: string;
  description: string;
  icon: typeof BookOpen;
}[] = [
  {
    id: 'aprendendo',
    title: tr("Estou aprendendo", "Estoy aprendiendo"),
    description: tr("Quero receitas fáceis, passo a passo calmo e lições claras de pontos básicos.", "Quiero patrones fáciles, instrucciones a mi ritmo y lecciones claras de puntos básicos."),
    icon: BookOpen,
  },
  {
    id: 'hobby',
    title: tr("Faço por diversão", "Tejo por diversión"),
    description: tr("Quero contar carreiras sem me perder, ouvir a receita e organizar minhas peças.", "Quiero contar las vueltas sin perderme, escuchar el patrón y organizar mis piezas."),
    icon: HeartHandshake,
  },
  {
    id: 'negocio',
    title: tr("Faço para vender", "Tejo para vender"),
    description: tr("Quero calcular preço com margem real, controlar encomendas, clientes e estoque de fios.", "Quiero calcular precios con un margen real y organizar pedidos, clientes e hilos."),
    icon: Store,
  },
];

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  userName,
  onSelectGoal,
  onSkip,
}) => {
  const firstName = userName?.trim().split(/\s+/)[0];

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-8">
      <div
        className="w-full max-w-2xl bg-white rounded-3xl border border-[#E5E2DC] p-6 sm:p-8 space-y-6 shadow-xs"
        data-testid="onboarding-screen"
      >
        <div className="space-y-2">
          <p className="text-sm font-semibold text-[#1B5E4A]">
            {firstName ? tr(`Que bom ter você aqui, ${firstName}!`, `¡Qué gusto tenerte aquí, ${firstName}!`) : tr("Boas-vindas à Crochela", "Te damos la bienvenida a Crochela")}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2421] text-balance">{tr("Como você utiliza o crochê?", "¿Para qué haces crochet?")}</h1>
          <p className="text-sm sm:text-base text-[#575D59] leading-relaxed">{tr("Escolha a opção que mais combina com você hoje. Todas as áreas continuam livres para acessar quando quiser.", "Elige la opción que mejor te represente hoy. Podrás entrar a las demás áreas cuando quieras.")}</p>
        </div>

        <div className="space-y-3">
          {GOAL_OPTIONS.map((option) => {
            const Icon = option.icon;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onSelectGoal(option.id)}
                className="w-full min-h-[76px] p-4 sm:p-5 rounded-2xl border border-[#E5E2DC] bg-[#FAFAF8] hover:border-[#1B5E4A] hover:bg-[#F0F7F4] text-left flex items-center justify-between gap-4 transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-white border border-[#E5E2DC] text-[#1B5E4A] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-base font-bold text-[#1F2421]">{option.title}</span>
                    <span className="mt-0.5 block text-sm text-[#575D59] leading-snug">
                      {option.description}
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-[#1B5E4A] shrink-0" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onSkip}
            className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold text-[#575D59] hover:text-[#1F2421] hover:bg-[#F1EFEA] cursor-pointer"
          >{tr("Pular apresentação", "Omitir presentación")}</button>
        </div>
      </div>
    </div>
  );
};
