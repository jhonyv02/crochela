import React, { useState } from 'react';
import { language, tr } from '../i18n';
import {
  AlertTriangle,
  BookMarked,
  Calculator,
  Check,
  ClipboardList,
  Copy,
  MessageCircle,
  Package,
  Plus,
  Receipt,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  BusinessCatalogItem,
  BusinessClient,
  BusinessData,
  BusinessExpense,
  BusinessOrder,
  BusinessOrderStatus,
  YarnStockItem,
} from '../types/crochet';
import {
  buildWhatsAppQuoteUrl,
  calculateSalePricingWithMargin,
  formatBRL,
} from '../utils/crochetLogic';

interface BusinessViewProps {
  business: BusinessData;
  onUpdateBusiness: (updater: (prev: BusinessData) => BusinessData) => void;
}

type BusinessTab = 'preco' | 'encomendas' | 'clientes' | 'estoque' | 'despesas' | 'catalogo';

const SUB_TABS: { id: BusinessTab; label: string; icon: typeof Calculator }[] = [
  { id: 'preco', label: tr("Preço e Margem", "Precio y margen"), icon: Calculator },
  { id: 'encomendas', label: tr("Encomendas", "Pedidos"), icon: ClipboardList },
  { id: 'clientes', label: 'Clientes', icon: Users },
  { id: 'estoque', label: tr("Estoque de Fios", "Inventario de hilos"), icon: Package },
  { id: 'despesas', label: tr("Despesas e Lucro", "Gastos y ganancias"), icon: Receipt },
  { id: 'catalogo', label: 'Catálogo', icon: BookMarked },
];

const ORDER_STATUS_LABELS: Record<BusinessOrderStatus, string> = {
  orcamento: 'Orçamento',
  em_producao: 'Em produção',
  pronta: 'Pronta',
  entregue: 'Entregue',
};

const decimalFormatter = new Intl.NumberFormat('es-419', {minimumFractionDigits: 2, maximumFractionDigits: 2});

function formatCalculatorAmount(amount: number): string {
  return language === 'es' ? decimalFormatter.format(amount) : formatBRL(amount);
}

function buildSpanishQuote({ phone, clientName, pieceName, price, deliveryDate }: {
  phone: string;
  clientName: string;
  pieceName: string;
  price: number;
  deliveryDate: string;
}): { url: string; message: string } {
  const greeting = clientName.trim() ? `¡Hola, ${clientName.trim()}!` : '¡Hola!';
  const lines = [
    `${greeting} ¿Cómo estás?`,
    'Te comparto la cotización de tu pieza de crochet artesanal:',
    `• Pieza: ${pieceName.trim() || 'Pieza por encargo'}`,
    `• Precio: ${formatCalculatorAmount(Math.max(0, price))} (moneda local)`,
  ];
  if (deliveryDate.trim()) lines.push(`• Plazo acordado: ${deliveryDate.trim()}`);
  lines.push('¡Avísame si quieres confirmar el color del hilo y comenzar la producción!');
  const message = lines.join('\n');
  const internationalPhone = phone.trim().replace(/^00/, '').replace(/\D/g, '');
  const base = internationalPhone ? `https://wa.me/${internationalPhone}` : 'https://wa.me/';
  return { url: `${base}?text=${encodeURIComponent(message)}`, message };
}

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export const BusinessView: React.FC<BusinessViewProps> = ({ business, onUpdateBusiness }) => {
  const [activeTab, setActiveTab] = useState<BusinessTab>('preco');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'order' | 'client' | 'yarn' | 'expense' | 'catalog';
    id: string;
    label: string;
  } | null>(null);

  // 1. Calculadora de preço com margem real vs markup
  const [materialCost, setMaterialCost] = useState(40);
  const [hoursWorked, setHoursWorked] = useState(5);
  const [hourlyRate, setHourlyRate] = useState(25);
  const [extraCosts, setExtraCosts] = useState(10);
  const [desiredMarginPercent, setDesiredMarginPercent] = useState(30);
  const [quotePieceName, setQuotePieceName] = useState(tr("Tapete artesanal sob medida", "Tapete artesanal a medida"));
  const [quoteClientName, setQuoteClientName] = useState('');
  const [quoteClientPhone, setQuoteClientPhone] = useState('');
  const [quoteDeliveryDate, setQuoteDeliveryDate] = useState('');

  const pricing = calculateSalePricingWithMargin({
    materialCost,
    hoursWorked,
    hourlyRate,
    extraCosts,
    desiredMarginPercent,
  });

  const mainQuote = language === 'es' ? buildSpanishQuote({
    phone: quoteClientPhone,
    clientName: quoteClientName,
    pieceName: quotePieceName,
    price: pricing.suggestedPrice,
    deliveryDate: quoteDeliveryDate,
  }) : buildWhatsAppQuoteUrl({
    phone: quoteClientPhone,
    clientName: quoteClientName,
    pieceName: quotePieceName,
    price: pricing.suggestedPrice,
    deliveryDate: quoteDeliveryDate,
  });

  // 2. Encomendas form
  const [orderClient, setOrderClient] = useState('');
  const [orderPhone, setOrderPhone] = useState('');
  const [orderPiece, setOrderPiece] = useState('');
  const [orderAmount, setOrderAmount] = useState('');
  const [orderMaterialCost, setOrderMaterialCost] = useState('');
  const [orderHours, setOrderHours] = useState('');
  const [orderDueDate, setOrderDueDate] = useState('');
  const [orderStatus, setOrderStatus] = useState<BusinessOrderStatus>('em_producao');
  const [orderNotes, setOrderNotes] = useState('');

  // 3. Clientes form
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientNotes, setClientNotes] = useState('');

  // 4. Estoque form
  const [yarnBrand, setYarnBrand] = useState('');
  const [yarnColor, setYarnColor] = useState('');
  const [yarnTex, setYarnTex] = useState('');
  const [yarnQty, setYarnQty] = useState(2);
  const [yarnGrams, setYarnGrams] = useState(200);
  const [yarnMinAlert, setYarnMinAlert] = useState(1);

  // 5. Despesas form
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('Fios e materiais');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().slice(0, 10));

  // 6. Catálogo form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catPrice, setCatPrice] = useState('');
  const [catHours, setCatHours] = useState('');

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2500);
    } catch {
      setCopiedKey(null);
    }
  };

  // Resumo financeiro real
  const totalRevenue = business.orders
    .filter((o) => o.status === 'pronta' || o.status === 'entregue')
    .reduce((acc, o) => acc + o.amount, 0);
  const totalOrderMaterials = business.orders
    .filter((o) => o.status === 'pronta' || o.status === 'entregue')
    .reduce((acc, o) => acc + o.materialCost, 0);
  const totalExpenses = business.expenses.reduce((acc, e) => acc + e.amount, 0);
  const netBusinessProfit = totalRevenue - totalOrderMaterials - totalExpenses;

  const executeDelete = () => {
    if (!confirmDelete) return;
    onUpdateBusiness((prev) => {
      if (confirmDelete.kind === 'order') {
        return { ...prev, orders: prev.orders.filter((o) => o.id !== confirmDelete.id) };
      }
      if (confirmDelete.kind === 'client') {
        return { ...prev, clients: prev.clients.filter((c) => c.id !== confirmDelete.id) };
      }
      if (confirmDelete.kind === 'yarn') {
        return { ...prev, yarnStock: prev.yarnStock.filter((y) => y.id !== confirmDelete.id) };
      }
      if (confirmDelete.kind === 'expense') {
        return { ...prev, expenses: prev.expenses.filter((e) => e.id !== confirmDelete.id) };
      }
      return { ...prev, catalog: prev.catalog.filter((c) => c.id !== confirmDelete.id) };
    });
    setConfirmDelete(null);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="space-y-2 border-b border-[#E5E2DC] pb-5">
        <p className="text-xs font-bold uppercase tracking-wide text-[#1B5E4A]">
          {tr("Área profissional separada do hobby", "Área profesional separada de la práctica por afición")}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2421]">{tr("Meu Negócio", "Mi negocio")}</h1>
        <p className="text-sm sm:text-base text-[#575D59]">
          {tr("Calcule seu preço com margem real, gerencie encomendas, clientes, estoque de fios e lucro.", "Calcula tus precios con un margen real y administra tus pedidos, clientes, inventario de hilos y ganancias.")}
        </p>
      </div>

      {/* Sub-abas */}
      <div
        role="tablist"
        aria-label={tr("Ferramentas do meu negócio", "Herramientas de mi negocio")}
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 p-1.5 rounded-2xl bg-[#EFECE6]"
      >
        {SUB_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] px-2.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                isActive ? 'bg-white text-[#1B5E4A] shadow-xs' : 'text-[#575D59] hover:text-[#1F2421]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. PREÇO DE VENDA E MARGEM REAL VS ACRÉSCIMO */}
      {activeTab === 'preco' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E5E2DC] p-5 sm:p-7 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1F2421]">
                {tr("Calculadora de preço de venda", "Calculadora de precio de venta")}
              </h2>
              <p className="mt-1 text-sm text-[#575D59]">
                {tr("Calcula o preço dividindo pela margem real sobre a venda e mostra a diferença para o acréscimo simples sobre o custo.", "Calcula el precio a partir del margen sobre la venta y compáralo con un recargo simple sobre el costo. Usa la misma moneda en todos los campos.")}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="biz-mat" className="block text-sm font-semibold mb-1">
                  {tr("Custo do material (R$)", "Costo de materiales (moneda local)")}
                </label>
                <input
                  id="biz-mat"
                  type="number"
                  min={0}
                  step="0.5"
                  value={materialCost}
                  onChange={(e) => setMaterialCost(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] font-mono tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="biz-extra" className="block text-sm font-semibold mb-1">
                  {tr("Despesas adicionais / embalagem (R$)", "Gastos adicionales o empaque (moneda local)")}
                </label>
                <input
                  id="biz-extra"
                  type="number"
                  min={0}
                  step="0.5"
                  value={extraCosts}
                  onChange={(e) => setExtraCosts(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] font-mono tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="biz-hours" className="block text-sm font-semibold mb-1">
                  {tr("Horas trabalhadas", "Horas trabajadas")}
                </label>
                <input
                  id="biz-hours"
                  type="number"
                  min={0}
                  step="0.5"
                  value={hoursWorked}
                  onChange={(e) => setHoursWorked(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] font-mono tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="biz-rate" className="block text-sm font-semibold mb-1">
                  {tr("Valor da sua hora (R$/h)", "Tarifa por hora (moneda local)")}
                </label>
                <input
                  id="biz-rate"
                  type="number"
                  min={0}
                  step="1"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] font-mono tabular-nums"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="biz-margin" className="block text-sm font-semibold mb-1">
                  {tr("Margem de lucro desejada sobre a venda (%) — máx. 85%", "Margen de ganancia deseado sobre la venta (%) · máx. 85%")}
                </label>
                <input
                  id="biz-margin"
                  type="number"
                  min={0}
                  max={85}
                  value={desiredMarginPercent}
                  onChange={(e) =>
                    setDesiredMarginPercent(Math.min(85, Math.max(0, Number(e.target.value) || 0)))
                  }
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] font-mono tabular-nums"
                />
              </div>
            </div>

            {/* Orçamento rápido para WhatsApp */}
            <div className="pt-4 border-t border-[#EFECE6] space-y-3">
              <h3 className="text-base font-bold text-[#1F2421]">
                {tr("Enviar orçamento pelo WhatsApp", "Enviar cotización por WhatsApp")}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="quote-piece" className="block text-xs font-semibold mb-1">
                    {tr("Nome da peça", "Nombre de la pieza")}
                  </label>
                  <input
                    id="quote-piece"
                    type="text"
                    value={quotePieceName}
                    onChange={(e) => setQuotePieceName(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="quote-client" className="block text-xs font-semibold mb-1">
                    {tr("Nome da cliente (opcional)", "Nombre de la clienta (opcional)")}
                  </label>
                  <input
                    id="quote-client"
                    type="text"
                    value={quoteClientName}
                    onChange={(e) => setQuoteClientName(e.target.value)}
                    placeholder={tr("Ex: Dona Lúcia", "Ej.: Lucía")}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="quote-phone" className="block text-xs font-semibold mb-1">
                    {tr("WhatsApp com DDD (opcional)", "WhatsApp con código de país (opcional)")}
                  </label>
                  <input
                    id="quote-phone"
                    type="tel"
                    value={quoteClientPhone}
                    onChange={(e) => setQuoteClientPhone(e.target.value)}
                    placeholder={tr("(11) 99999-9999", "+52 55 1234 5678")}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="quote-date" className="block text-xs font-semibold mb-1">
                    {tr("Prazo de entrega", "Plazo de entrega")}
                  </label>
                  <input
                    id="quote-date"
                    type="text"
                    value={quoteDeliveryDate}
                    onChange={(e) => setQuoteDeliveryDate(e.target.value)}
                    placeholder={tr("Ex: 7 dias úteis", "Ej.: 7 días hábiles")}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <a
                  href={mainQuote.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#1B5E4A] text-white text-sm font-bold hover:bg-[#144838] inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{tr("Abrir orçamento no WhatsApp", "Abrir cotización en WhatsApp")}</span>
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyText('main-quote', mainQuote.message)}
                  className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#D8D4CC] bg-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  {copiedKey === 'main-quote' ? (
                    <>
                      <Check className="w-4 h-4 text-[#1B5E4A]" aria-hidden="true" />
                      <span>Texto copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>Copiar texto</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E5E2DC] p-5 sm:p-7 space-y-5">
            <div>
              <span className="text-sm font-semibold text-[#1B5E4A]">
                {tr("Preço sugerido de venda", "Precio de venta sugerido (moneda local)")}
              </span>
              <p
                data-testid="biz-suggested-price"
                className="mt-1 font-mono text-4xl sm:text-5xl font-bold text-[#1F2421] tabular-nums"
              >
                {formatCalculatorAmount(pricing.suggestedPrice)}
              </p>
            </div>

            <dl className="space-y-3 pt-4 border-t border-[#EFECE6] text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-[#575D59]">{tr("Custo total (material + extras + mão de obra)", "Costo total (materiales + extras + mano de obra)")}</dt>
                <dd
                  data-testid="biz-total-cost"
                  className="font-mono font-semibold text-[#1F2421] tabular-nums"
                >
                  {formatCalculatorAmount(pricing.totalCost)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#1B5E4A] font-semibold">{tr("Lucro estimado", "Ganancia estimada")}</dt>
                <dd
                  data-testid="biz-estimated-profit"
                  className="font-mono font-bold text-[#1B5E4A] tabular-nums"
                >
                  {formatCalculatorAmount(pricing.estimatedProfit)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#575D59]">{tr("Margem de lucro real (sobre a venda)", "Margen de ganancia real (sobre la venta)")}</dt>
                <dd
                  data-testid="biz-real-margin"
                  className="font-mono font-bold text-[#1B5E4A] tabular-nums"
                >
                  {pricing.realMarginPercent.toFixed(2)}%
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#575D59]">{tr("Acréscimo equivalente sobre o custo (Markup)", "Recargo equivalente sobre el costo (markup)")}</dt>
                <dd
                  data-testid="biz-markup-percent"
                  className="font-mono font-semibold text-[#1F2421] tabular-nums"
                >
                  {pricing.markupPercent.toFixed(2)}%
                </dd>
              </div>
            </dl>

            <div className="rounded-2xl bg-[#FAFAF8] border border-[#EFECE6] p-4 text-xs text-[#575D59] leading-relaxed space-y-1">
              <p className="font-bold text-[#1F2421]">
                {tr("Margem real vs. Acréscimo sobre o custo", "Margen real frente al recargo sobre el costo")}
              </p>
              <p>
                {tr(`Se você apenas somasse ${desiredMarginPercent}% ao custo, cobraria`, `Si solo sumaras un ${desiredMarginPercent}% al costo, cobrarías`)}{' '}
                <strong className="font-mono text-[#1F2421]">
                  {formatCalculatorAmount(pricing.markupComparisonPrice)}
                </strong>{' '}
                {tr(`(ganho menor que ${desiredMarginPercent}% sobre o valor vendido). Usando a margem real`, `(una ganancia menor al ${desiredMarginPercent}% del precio de venta). Con el margen real`)}{' '}
                <span className="font-mono">{tr('Custo', 'Costo')} ÷ (1 − {desiredMarginPercent}%)</span>{tr(`, os ${desiredMarginPercent}% sobram de verdade após cobrir todos os custos.`, `, te queda el ${desiredMarginPercent}% después de cubrir todos los costos.`)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. ENCOMENDAS E PRAZOS */}
      {activeTab === 'encomendas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!orderPiece.trim()) return;
              const created: BusinessOrder = {
                id: uid('ord'),
                clientName: orderClient.trim() || 'Cliente sem nome',
                clientPhone: orderPhone.trim(),
                pieceName: orderPiece.trim(),
                amount: Math.max(0, Number(orderAmount) || 0),
                materialCost: Math.max(0, Number(orderMaterialCost) || 0),
                hoursWorked: Math.max(0, Number(orderHours) || 0),
                dueDate: orderDueDate,
                status: orderStatus,
                notes: orderNotes.trim(),
                createdAt: new Date().toISOString(),
              };
              onUpdateBusiness((prev) => ({ ...prev, orders: [created, ...prev.orders] }));
              setOrderPiece('');
              setOrderClient('');
              setOrderPhone('');
              setOrderAmount('');
              setOrderMaterialCost('');
              setOrderHours('');
              setOrderDueDate('');
              setOrderNotes('');
            }}
            className="lg:col-span-5 bg-white rounded-3xl border border-[#E5E2DC] p-5 sm:p-6 space-y-3.5"
          >
            <h2 className="font-display text-xl font-bold text-[#1F2421]">Nova encomenda</h2>
            <div>
              <label htmlFor="ord-piece" className="block text-xs font-semibold mb-1">
                Peça encomendada *
              </label>
              <input
                id="ord-piece"
                type="text"
                required
                value={orderPiece}
                onChange={(e) => setOrderPiece(e.target.value)}
                placeholder="Ex: Jogo de banheiro 3 peças"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="ord-client" className="block text-xs font-semibold mb-1">
                  Cliente
                </label>
                <input
                  id="ord-client"
                  type="text"
                  value={orderClient}
                  onChange={(e) => setOrderClient(e.target.value)}
                  placeholder="Nome"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
                />
              </div>
              <div>
                <label htmlFor="ord-phone" className="block text-xs font-semibold mb-1">
                  WhatsApp
                </label>
                <input
                  id="ord-phone"
                  type="tel"
                  value={orderPhone}
                  onChange={(e) => setOrderPhone(e.target.value)}
                  placeholder="(11) 9..."
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="ord-amount" className="block text-xs font-semibold mb-1">
                  Valor (R$)
                </label>
                <input
                  id="ord-amount"
                  type="number"
                  min={0}
                  step="0.5"
                  value={orderAmount}
                  onChange={(e) => setOrderAmount(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] font-mono text-sm"
                />
              </div>
              <div>
                <label htmlFor="ord-cost" className="block text-xs font-semibold mb-1">
                  Custo fio (R$)
                </label>
                <input
                  id="ord-cost"
                  type="number"
                  min={0}
                  step="0.5"
                  value={orderMaterialCost}
                  onChange={(e) => setOrderMaterialCost(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] font-mono text-sm"
                />
              </div>
              <div>
                <label htmlFor="ord-hours" className="block text-xs font-semibold mb-1">
                  Horas
                </label>
                <input
                  id="ord-hours"
                  type="number"
                  min={0}
                  step="0.5"
                  value={orderHours}
                  onChange={(e) => setOrderHours(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] font-mono text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="ord-due" className="block text-xs font-semibold mb-1">
                  Prazo de entrega
                </label>
                <input
                  id="ord-due"
                  type="date"
                  value={orderDueDate}
                  onChange={(e) => setOrderDueDate(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
                />
              </div>
              <div>
                <label htmlFor="ord-status" className="block text-xs font-semibold mb-1">
                  Situação
                </label>
                <select
                  id="ord-status"
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value as BusinessOrderStatus)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
                >
                  <option value="orcamento">Orçamento</option>
                  <option value="em_producao">Em produção</option>
                  <option value="pronta">Pronta</option>
                  <option value="entregue">Entregue</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="ord-notes" className="block text-xs font-semibold mb-1">
                Cor combinada / observações
              </label>
              <input
                id="ord-notes"
                type="text"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="Ex: Barbante verde musgo"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#1B5E4A] text-white text-sm font-bold hover:bg-[#144838] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Registrar encomenda</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {business.orders.length === 0 ? (
              <div className="bg-white rounded-3xl border border-[#E5E2DC] p-8 text-center text-sm text-[#575D59]">
                Nenhuma encomenda registrada ainda. Use o formulário ao lado para anotar prazos e
                valores.
              </div>
            ) : (
              business.orders.map((ord) => {
                const quote = buildWhatsAppQuoteUrl({
                  phone: ord.clientPhone,
                  clientName: ord.clientName,
                  pieceName: ord.pieceName,
                  price: ord.amount,
                  deliveryDate: ord.dueDate,
                  notes: ord.notes,
                });
                return (
                  <article
                    key={ord.id}
                    className="bg-white rounded-2xl border border-[#E5E2DC] p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-[#575D59]">
                          {ord.clientName}
                          {ord.dueDate ? ` · Prazo ${ord.dueDate}` : ''}
                        </p>
                        <h3 className="font-display text-lg font-bold text-[#1F2421]">
                          {ord.pieceName}
                        </h3>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono text-lg font-bold text-[#1B5E4A] tabular-nums">
                          {formatBRL(ord.amount)}
                        </span>
                      </div>
                    </div>

                    {ord.notes && <p className="text-xs text-[#575D59]">{ord.notes}</p>}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFECE6]">
                      <select
                        aria-label={`Situação de ${ord.pieceName}`}
                        value={ord.status}
                        onChange={(e) => {
                          const next = e.target.value as BusinessOrderStatus;
                          onUpdateBusiness((prev) => ({
                            ...prev,
                            orders: prev.orders.map((o) =>
                              o.id === ord.id ? { ...o, status: next } : o
                            ),
                          }));
                        }}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-xs font-semibold"
                      >
                        {Object.entries(ORDER_STATUS_LABELS).map(([k, lbl]) => (
                          <option key={k} value={k}>
                            {lbl}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-2">
                        <a
                          href={quote.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#F0F7F4] text-[#1B5E4A] text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({ kind: 'order', id: ord.id, label: ord.pieceName })
                          }
                          aria-label={`Excluir encomenda ${ord.pieceName}`}
                          className="min-h-[40px] min-w-[40px] rounded-xl text-[#991B1B] hover:bg-[#FEF2F2] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* 3. CLIENTES */}
      {activeTab === 'clientes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!clientName.trim()) return;
              const created: BusinessClient = {
                id: uid('cli'),
                name: clientName.trim(),
                phone: clientPhone.trim(),
                notes: clientNotes.trim(),
                createdAt: new Date().toISOString(),
              };
              onUpdateBusiness((prev) => ({ ...prev, clients: [created, ...prev.clients] }));
              setClientName('');
              setClientPhone('');
              setClientNotes('');
            }}
            className="lg:col-span-5 bg-white rounded-3xl border border-[#E5E2DC] p-5 sm:p-6 space-y-3.5"
          >
            <h2 className="font-display text-xl font-bold text-[#1F2421]">Cadastrar cliente</h2>
            <div>
              <label htmlFor="cli-name" className="block text-xs font-semibold mb-1">
                Nome da cliente *
              </label>
              <input
                id="cli-name"
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Ex: Dona Carmem"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
              />
            </div>
            <div>
              <label htmlFor="cli-phone" className="block text-xs font-semibold mb-1">
                Telefone / WhatsApp
              </label>
              <input
                id="cli-phone"
                type="tel"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="(11) 99999-9999"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
              />
            </div>
            <div>
              <label htmlFor="cli-notes" className="block text-xs font-semibold mb-1">
                Preferências e endereço
              </label>
              <textarea
                id="cli-notes"
                rows={3}
                value={clientNotes}
                onChange={(e) => setClientNotes(e.target.value)}
                placeholder="Ex: Gosta de tons neutros e entrega aos sábados"
                className="w-full px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#1B5E4A] text-white text-sm font-bold hover:bg-[#144838] cursor-pointer"
            >
              Salvar cliente
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {business.clients.length === 0 ? (
              <div className="bg-white rounded-3xl border border-[#E5E2DC] p-8 text-center text-sm text-[#575D59]">
                Nenhum cliente cadastrado ainda.
              </div>
            ) : (
              business.clients.map((cli) => (
                <article
                  key={cli.id}
                  className="bg-white rounded-2xl border border-[#E5E2DC] p-4 sm:p-5 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <h3 className="font-display text-lg font-bold text-[#1F2421]">{cli.name}</h3>
                    {cli.phone && <p className="text-xs font-mono text-[#1B5E4A]">{cli.phone}</p>}
                    {cli.notes && <p className="text-sm text-[#575D59]">{cli.notes}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmDelete({ kind: 'client', id: cli.id, label: cli.name })
                    }
                    aria-label={`Excluir cliente ${cli.name}`}
                    className="min-h-[40px] min-w-[40px] rounded-xl text-[#991B1B] hover:bg-[#FEF2F2] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {/* 4. ESTOQUE DE FIOS */}
      {activeTab === 'estoque' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!yarnBrand.trim()) return;
              const created: YarnStockItem = {
                id: uid('yarn'),
                brand: yarnBrand.trim(),
                color: yarnColor.trim(),
                texOrWeight: yarnTex.trim(),
                quantitySkeins: Math.max(0, yarnQty),
                gramsPerSkein: Math.max(10, yarnGrams),
                minAlertSkeins: Math.max(0, yarnMinAlert),
              };
              onUpdateBusiness((prev) => ({ ...prev, yarnStock: [created, ...prev.yarnStock] }));
              setYarnBrand('');
              setYarnColor('');
              setYarnTex('');
            }}
            className="lg:col-span-5 bg-white rounded-3xl border border-[#E5E2DC] p-5 sm:p-6 space-y-3.5"
          >
            <h2 className="font-display text-xl font-bold text-[#1F2421]">Adicionar fio ao estoque</h2>
            <div>
              <label htmlFor="yarn-brand" className="block text-xs font-semibold mb-1">
                Marca / Tipo *
              </label>
              <input
                id="yarn-brand"
                type="text"
                required
                value={yarnBrand}
                onChange={(e) => setYarnBrand(e.target.value)}
                placeholder="Ex: Barbante EuroRoma nº 6"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="yarn-color" className="block text-xs font-semibold mb-1">
                  Cor e lote
                </label>
                <input
                  id="yarn-color"
                  type="text"
                  value={yarnColor}
                  onChange={(e) => setYarnColor(e.target.value)}
                  placeholder="Ex: Cru 100"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
                />
              </div>
              <div>
                <label htmlFor="yarn-tex" className="block text-xs font-semibold mb-1">
                  TEX / Espessura
                </label>
                <input
                  id="yarn-tex"
                  type="text"
                  value={yarnTex}
                  onChange={(e) => setYarnTex(e.target.value)}
                  placeholder="Ex: 885 TEX"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="yarn-qty" className="block text-xs font-semibold mb-1">
                  Novelos
                </label>
                <input
                  id="yarn-qty"
                  type="number"
                  min={0}
                  value={yarnQty}
                  onChange={(e) => setYarnQty(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] font-mono text-sm"
                />
              </div>
              <div>
                <label htmlFor="yarn-grams" className="block text-xs font-semibold mb-1">
                  g / novelo
                </label>
                <input
                  id="yarn-grams"
                  type="number"
                  min={10}
                  value={yarnGrams}
                  onChange={(e) => setYarnGrams(Math.max(10, Number(e.target.value) || 10))}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] font-mono text-sm"
                />
              </div>
              <div>
                <label htmlFor="yarn-alert" className="block text-xs font-semibold mb-1">
                  Aviso mínimo
                </label>
                <input
                  id="yarn-alert"
                  type="number"
                  min={0}
                  value={yarnMinAlert}
                  onChange={(e) => setYarnMinAlert(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] font-mono text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#1B5E4A] text-white text-sm font-bold hover:bg-[#144838] cursor-pointer"
            >
              Adicionar ao estoque
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {business.yarnStock.length === 0 ? (
              <div className="bg-white rounded-3xl border border-[#E5E2DC] p-8 text-center text-sm text-[#575D59]">
                Seu estoque de fios está vazio. Cadastre seus cones e novelos para evitar comprar cor
                repetida ou faltar no meio da encomenda.
              </div>
            ) : (
              business.yarnStock.map((yarn) => {
                const isLow = yarn.quantitySkeins <= yarn.minAlertSkeins;
                return (
                  <article
                    key={yarn.id}
                    className="bg-white rounded-2xl border border-[#E5E2DC] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-[#575D59]">
                        {yarn.color || 'Cor padrão'}
                        {yarn.texOrWeight ? ` · ${yarn.texOrWeight}` : ''}
                        {' · '}
                        {yarn.gramsPerSkein}g/un
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#1F2421]">{yarn.brand}</h3>
                      {isLow && (
                        <p className="text-xs font-bold text-[#9A5B13] inline-flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Estoque baixo (repor em breve)</span>
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateBusiness((prev) => ({
                            ...prev,
                            yarnStock: prev.yarnStock.map((y) =>
                              y.id === yarn.id
                                ? { ...y, quantitySkeins: Math.max(0, y.quantitySkeins - 1) }
                                : y
                            ),
                          }))
                        }
                        className="min-h-[40px] min-w-[40px] rounded-xl border border-[#D8D4CC] font-bold cursor-pointer"
                        aria-label={`Diminuir quantidade de ${yarn.brand}`}
                      >
                        -
                      </button>
                      <span className="font-mono text-base font-bold px-2 tabular-nums">
                        {yarn.quantitySkeins} un
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateBusiness((prev) => ({
                            ...prev,
                            yarnStock: prev.yarnStock.map((y) =>
                              y.id === yarn.id ? { ...y, quantitySkeins: y.quantitySkeins + 1 } : y
                            ),
                          }))
                        }
                        className="min-h-[40px] min-w-[40px] rounded-xl border border-[#D8D4CC] font-bold cursor-pointer"
                        aria-label={`Aumentar quantidade de ${yarn.brand}`}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({ kind: 'yarn', id: yarn.id, label: yarn.brand })
                        }
                        aria-label={`Excluir ${yarn.brand}`}
                        className="min-h-[40px] min-w-[40px] rounded-xl text-[#991B1B] hover:bg-[#FEF2F2] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* 5. DESPESAS E LUCRO */}
      {activeTab === 'despesas' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
              <span className="text-xs font-semibold text-[#575D59]">
                Vendas concluídas (Prontas / Entregues)
              </span>
              <p className="mt-1 font-mono text-2xl font-bold text-[#1F2421] tabular-nums">
                {formatBRL(totalRevenue)}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
              <span className="text-xs font-semibold text-[#575D59]">
                Despesas + custos de fio
              </span>
              <p className="mt-1 font-mono text-2xl font-bold text-[#991B1B] tabular-nums">
                {formatBRL(totalExpenses + totalOrderMaterials)}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#1B5E4A]/40 p-5">
              <span className="text-xs font-semibold text-[#1B5E4A]">Lucro líquido apurado</span>
              <p className="mt-1 font-mono text-2xl font-bold text-[#1B5E4A] tabular-nums">
                {formatBRL(netBusinessProfit)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!expenseDesc.trim()) return;
                const created: BusinessExpense = {
                  id: uid('exp'),
                  description: expenseDesc.trim(),
                  category: expenseCategory,
                  amount: Math.max(0, Number(expenseAmount) || 0),
                  date: expenseDate,
                };
                onUpdateBusiness((prev) => ({ ...prev, expenses: [created, ...prev.expenses] }));
                setExpenseDesc('');
                setExpenseAmount('');
              }}
              className="lg:col-span-5 bg-white rounded-3xl border border-[#E5E2DC] p-5 sm:p-6 space-y-3.5"
            >
              <h2 className="font-display text-xl font-bold text-[#1F2421]">Registrar despesa</h2>
              <div>
                <label htmlFor="exp-desc" className="block text-xs font-semibold mb-1">
                  Descrição *
                </label>
                <input
                  id="exp-desc"
                  type="text"
                  required
                  value={expenseDesc}
                  onChange={(e) => setExpenseDesc(e.target.value)}
                  placeholder="Ex: Sacolas craft e etiquetas"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="exp-cat" className="block text-xs font-semibold mb-1">
                    Categoria
                  </label>
                  <select
                    id="exp-cat"
                    value={expenseCategory}
                    onChange={(e) => setExpenseCategory(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
                  >
                    <option value="Fios e materiais">Fios e materiais</option>
                    <option value="Embalagens">Embalagens</option>
                    <option value="Frete / Entrega">Frete / Entrega</option>
                    <option value="Agulhas e acessórios">Agulhas e acessórios</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="exp-val" className="block text-xs font-semibold mb-1">
                    Valor (R$)
                  </label>
                  <input
                    id="exp-val"
                    type="number"
                    min={0}
                    step="0.5"
                    required
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] font-mono text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="exp-date" className="block text-xs font-semibold mb-1">
                  Data
                </label>
                <input
                  id="exp-date"
                  type="date"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#1B5E4A] text-white text-sm font-bold hover:bg-[#144838] cursor-pointer"
              >
                Salvar despesa
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {business.expenses.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#E5E2DC] p-8 text-center text-sm text-[#575D59]">
                  Nenhuma despesa anotada ainda.
                </div>
              ) : (
                business.expenses.map((exp) => (
                  <article
                    key={exp.id}
                    className="bg-white rounded-2xl border border-[#E5E2DC] p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs text-[#575D59]">
                        {exp.category}
                        {exp.date ? ` · ${exp.date}` : ''}
                      </p>
                      <h3 className="font-bold text-sm sm:text-base text-[#1F2421]">
                        {exp.description}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-bold text-[#991B1B] tabular-nums">
                        - {formatBRL(exp.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({ kind: 'expense', id: exp.id, label: exp.description })
                        }
                        aria-label={`Excluir despesa ${exp.description}`}
                        className="min-h-[40px] min-w-[40px] rounded-xl text-[#991B1B] hover:bg-[#FEF2F2] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. CATÁLOGO DE PEÇAS */}
      {activeTab === 'catalogo' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!catName.trim()) return;
              const created: BusinessCatalogItem = {
                id: uid('cat'),
                name: catName.trim(),
                description: catDesc.trim(),
                basePrice: Math.max(0, Number(catPrice) || 0),
                estimatedHours: Math.max(0, Number(catHours) || 0),
              };
              onUpdateBusiness((prev) => ({ ...prev, catalog: [created, ...prev.catalog] }));
              setCatName('');
              setCatDesc('');
              setCatPrice('');
              setCatHours('');
            }}
            className="lg:col-span-5 bg-white rounded-3xl border border-[#E5E2DC] p-5 sm:p-6 space-y-3.5"
          >
            <h2 className="font-display text-xl font-bold text-[#1F2421]">
              Adicionar ao meu catálogo
            </h2>
            <div>
              <label htmlFor="cat-name" className="block text-xs font-semibold mb-1">
                Nome da peça *
              </label>
              <input
                id="cat-name"
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Ex: Sousplat Ponto Pipoca (unidade)"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="cat-price" className="block text-xs font-semibold mb-1">
                  Preço base (R$)
                </label>
                <input
                  id="cat-price"
                  type="number"
                  min={0}
                  step="0.5"
                  required
                  value={catPrice}
                  onChange={(e) => setCatPrice(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] font-mono text-sm"
                />
              </div>
              <div>
                <label htmlFor="cat-hours" className="block text-xs font-semibold mb-1">
                  Horas médias
                </label>
                <input
                  id="cat-hours"
                  type="number"
                  min={0}
                  step="0.5"
                  value={catHours}
                  onChange={(e) => setCatHours(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] font-mono text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="cat-desc" className="block text-xs font-semibold mb-1">
                Descrição e medida
              </label>
              <textarea
                id="cat-desc"
                rows={2}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Ex: 38 cm em fio 100% algodão, várias cores"
                className="w-full px-3 py-2 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#1B5E4A] text-white text-sm font-bold hover:bg-[#144838] cursor-pointer"
            >
              Salvar no catálogo
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {business.catalog.length === 0 ? (
              <div className="bg-white rounded-3xl border border-[#E5E2DC] p-8 text-center text-sm text-[#575D59]">
                Seu catálogo de vendas ainda está vazio. Cadastre as peças que você mais vende para
                enviar orçamento em 1 toque.
              </div>
            ) : (
              business.catalog.map((item) => {
                const quote = buildWhatsAppQuoteUrl({
                  pieceName: item.name,
                  price: item.basePrice,
                  notes: item.description,
                });
                return (
                  <article
                    key={item.id}
                    className="bg-white rounded-2xl border border-[#E5E2DC] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <h3 className="font-display text-lg font-bold text-[#1F2421]">{item.name}</h3>
                      {item.description && <p className="text-xs text-[#575D59]">{item.description}</p>}
                      <p className="text-xs font-mono text-[#1B5E4A] font-bold tabular-nums">
                        {formatBRL(item.basePrice)}
                        {item.estimatedHours > 0 ? ` · ~${item.estimatedHours}h` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={quote.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#F0F7F4] text-[#1B5E4A] text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Enviar valor</span>
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({ kind: 'catalog', id: item.id, label: item.name })
                        }
                        aria-label={`Excluir item ${item.name}`}
                        className="min-h-[40px] min-w-[40px] rounded-xl text-[#991B1B] hover:bg-[#FEF2F2] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Confirmação de exclusão */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirmar exclusão"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="bg-white w-full max-w-sm rounded-3xl border border-[#E5E2DC] p-6 space-y-4 shadow-xl">
            <h2 className="font-display text-xl font-bold text-[#1F2421]">Confirmar exclusão?</h2>
            <p className="text-sm text-[#575D59]">
              Deseja remover <strong className="text-[#1F2421]">{confirmDelete.label}</strong>?
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-[#D8D4CC] text-sm font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={executeDelete}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#B91C1C] text-white text-sm font-bold cursor-pointer"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
