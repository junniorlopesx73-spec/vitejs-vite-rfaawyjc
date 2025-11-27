import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Wallet,
  TrendingDown,
  DollarSign,
  PieChart,
  AlertCircle,
  Bot,
  Download,
  X,
  Users,
  Settings,
  User,
  Edit2,
  Save,
} from 'lucide-react';

// --- VERSÃO OFFLINE (LOCAL STORAGE) ---
// Funciona direto no celular sem precisar de configuração de banco de dados
// Os dados ficam salvos na memória do navegador do seu celular.

export default function App() {
  // Estados de Dados
  const [names, setNames] = useState({ p1: 'Pessoa 1', p2: 'Pessoa 2' });
  const [incomes, setIncomes] = useState({ p1: 0, p2: 0 });
  const [expenses, setExpenses] = useState([]);

  // Estados de formulário
  const [descInput, setDescInput] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('Alimentação');
  const [personInput, setPersonInput] = useState('p1');
  const [incomeInput, setIncomeInput] = useState('');
  const [incomePerson, setIncomePerson] = useState('p1');

  // Modais
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [showNamesModal, setShowNamesModal] = useState(false);
  const [name1Input, setName1Input] = useState('');
  const [name2Input, setName2Input] = useState('');

  // CARREGAR DADOS AO INICIAR
  useEffect(() => {
    const savedData = localStorage.getItem('contas_conjuntas_data');
    if (savedData) {
      const data = JSON.parse(savedData);
      setNames(data.names || { p1: 'Pessoa 1', p2: 'Pessoa 2' });
      setIncomes(data.incomes || { p1: 0, p2: 0 });
      setExpenses(data.expenses || []);
      setName1Input(data.names?.p1 || 'Pessoa 1');
      setName2Input(data.names?.p2 || 'Pessoa 2');
    }
  }, []);

  // SALVAR DADOS SEMPRE QUE MUDAR
  useEffect(() => {
    const dataToSave = { names, incomes, expenses };
    localStorage.setItem('contas_conjuntas_data', JSON.stringify(dataToSave));
  }, [names, incomes, expenses]);

  // --- Cálculos ---
  const expensesP1 = expenses.filter((e) => e.person === 'p1');
  const expensesP2 = expenses.filter((e) => e.person === 'p2');
  const totalExpP1 = expensesP1.reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpP2 = expensesP2.reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpJoint = totalExpP1 + totalExpP2;
  const balanceP1 = incomes.p1 - totalExpP1;
  const balanceP2 = incomes.p2 - totalExpP2;
  const balanceJoint = incomes.p1 + incomes.p2 - totalExpJoint;

  // --- Ações ---
  const handleUpdateNames = (e) => {
    e.preventDefault();
    setNames({ p1: name1Input || 'Pessoa 1', p2: name2Input || 'Pessoa 2' });
    setShowNamesModal(false);
  };

  const handleSetIncome = (e) => {
    e.preventDefault();
    if (!incomeInput) return;
    setIncomes({ ...incomes, [incomePerson]: parseFloat(incomeInput) });
    setIncomeInput('');
    setShowIncomeModal(false);
  };

  const handleAddExpense = (e) => {
    e.preventDefault();
    if (!descInput || !amountInput) return;
    const newExpense = {
      id: Date.now(),
      description: descInput,
      amount: parseFloat(amountInput),
      category: categoryInput,
      person: personInput,
      date: new Date().toLocaleDateString('pt-BR'),
    };
    setExpenses([newExpense, ...expenses]); // Novo no topo
    setDescInput('');
    setAmountInput('');
  };

  const handleDelete = (id) => {
    setExpenses(expenses.filter((e) => e.id !== id));
  };

  const formatMoney = (val) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  // Componente de Cartão
  const SummaryCard = ({
    title,
    income,
    expense,
    balance,
    color,
    icon: Icon,
    isJoint,
    onEditName,
  }) => (
    <div
      className={`p-4 rounded-2xl shadow-sm border border-slate-200 bg-white relative overflow-hidden ${
        isJoint ? 'ring-2 ring-indigo-500' : ''
      }`}
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <h3 className={`font-bold flex items-center gap-2 ${color}`}>
            <Icon className="w-5 h-5" />
            <span className="truncate max-w-[120px] sm:max-w-none">
              {title}
            </span>
          </h3>
          {onEditName && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEditName();
              }}
              className="text-slate-300 hover:text-indigo-600 p-1 rounded-full hover:bg-indigo-50"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        {isJoint && (
          <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-1 rounded-full whitespace-nowrap">
            Total
          </span>
        )}
      </div>
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Entrada</span>
          <span className="font-semibold text-emerald-600">
            {formatMoney(income)}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Saída</span>
          <span className="font-semibold text-rose-600">
            -{formatMoney(expense)}
          </span>
        </div>
        <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
          <span className="text-slate-600 font-medium">Saldo</span>
          <span
            className={`text-lg font-bold ${
              balance >= 0 ? 'text-indigo-600' : 'text-red-500'
            }`}
          >
            {formatMoney(balance)}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 p-3 md:p-8 pb-20 md:pb-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Cabeçalho */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2.5 rounded-xl shadow-lg">
              <Users className="text-white w-6 h-6 md:w-8 md:h-8" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-slate-900">
                CONTAS CONJUNTAS
              </h1>
              <p className="text-slate-500 text-sm">
                Versão Simplificada (Offline)
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowNamesModal(true)}
              className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 flex items-center gap-2 text-sm font-medium"
            >
              <Edit2 className="w-4 h-4" /> Nomes
            </button>
            <button
              onClick={() => setShowInstallModal(true)}
              className="px-4 py-2 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-xl hover:bg-indigo-100 flex items-center gap-2 text-sm font-medium"
            >
              <Download className="w-4 h-4" /> App
            </button>
          </div>
        </header>

        {/* Modais */}
        {showNamesModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl animate-fadeIn">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold">Nomes</h3>
                <button onClick={() => setShowNamesModal(false)}>
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <form onSubmit={handleUpdateNames} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">
                    Pessoa 1
                  </label>
                  <input
                    value={name1Input}
                    onChange={(e) => setName1Input(e.target.value)}
                    className="w-full p-3 border rounded-xl mt-1 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">
                    Pessoa 2
                  </label>
                  <input
                    value={name2Input}
                    onChange={(e) => setName2Input(e.target.value)}
                    className="w-full p-3 border rounded-xl mt-1 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold"
                >
                  Salvar
                </button>
              </form>
            </div>
          </div>
        )}

        {showIncomeModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl animate-fadeIn">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold">Renda Mensal</h3>
                <button onClick={() => setShowIncomeModal(false)}>
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <form onSubmit={handleSetIncome} className="space-y-4">
                <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setIncomePerson('p1')}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                      incomePerson === 'p1'
                        ? 'bg-white shadow text-indigo-600'
                        : 'text-slate-500'
                    }`}
                  >
                    {names.p1}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIncomePerson('p2')}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                      incomePerson === 'p2'
                        ? 'bg-white shadow text-indigo-600'
                        : 'text-slate-500'
                    }`}
                  >
                    {names.p2}
                  </button>
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-500 uppercase font-bold mb-2">
                    Renda de {incomePerson === 'p1' ? names.p1 : names.p2}
                  </p>
                  <input
                    type="number"
                    step="0.01"
                    value={incomeInput}
                    onChange={(e) => setIncomeInput(e.target.value)}
                    className="w-full p-3 border rounded-xl outline-none text-2xl font-bold text-center text-emerald-600"
                    placeholder="R$ 0,00"
                    autoFocus
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold"
                >
                  Salvar Renda
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Resumos */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SummaryCard
            title="Total Unido"
            income={incomes.p1 + incomes.p2}
            expense={totalExpJoint}
            balance={balanceJoint}
            color="text-indigo-600"
            icon={Users}
            isJoint={true}
          />
          <div
            className="cursor-pointer"
            onClick={() => {
              setIncomePerson('p1');
              setShowIncomeModal(true);
            }}
          >
            <SummaryCard
              title={names.p1}
              income={incomes.p1}
              expense={totalExpP1}
              balance={balanceP1}
              color="text-slate-700"
              icon={User}
              isJoint={false}
              onEditName={() => setShowNamesModal(true)}
            />
          </div>
          <div
            className="cursor-pointer"
            onClick={() => {
              setIncomePerson('p2');
              setShowIncomeModal(true);
            }}
          >
            <SummaryCard
              title={names.p2}
              income={incomes.p2}
              expense={totalExpP2}
              balance={balanceP2}
              color="text-slate-700"
              icon={User}
              isJoint={false}
              onEditName={() => setShowNamesModal(true)}
            />
          </div>
        </div>

        {/* Formulário e Lista */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 lg:sticky lg:top-6">
              <h3 className="font-bold text-lg mb-4 text-slate-700 flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-600" /> Novo Gasto
              </h3>
              <form onSubmit={handleAddExpense} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                    Quem gastou?
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPersonInput('p1')}
                      className={`p-2 rounded-xl text-sm font-medium border transition ${
                        personInput === 'p1'
                          ? 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-1 ring-indigo-500'
                          : 'bg-white border-slate-200 text-slate-500'
                      }`}
                    >
                      {names.p1}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPersonInput('p2')}
                      className={`p-2 rounded-xl text-sm font-medium border transition ${
                        personInput === 'p2'
                          ? 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-1 ring-indigo-500'
                          : 'bg-white border-slate-200 text-slate-500'
                      }`}
                    >
                      {names.p2}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-500 mb-1">
                    Descrição
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Mercado..."
                    value={descInput}
                    onChange={(e) => setDescInput(e.target.value)}
                    className="w-full p-3 text-base border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-500 mb-1">
                    Valor (R$)
                  </label>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    step="0.01"
                    inputMode="decimal"
                    className="w-full p-3 text-base border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-500 mb-1">
                    Categoria
                  </label>
                  <select
                    value={categoryInput}
                    onChange={(e) => setCategoryInput(e.target.value)}
                    className="w-full p-3 text-base border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                  >
                    <option value="Alimentação">Alimentação</option>
                    <option value="Moradia">Moradia</option>
                    <option value="Transporte">Transporte</option>
                    <option value="Cartão de Crédito">Cartão de Crédito</option>
                    <option value="Lazer">Lazer</option>
                    <option value="Saúde">Saúde</option>
                    <option value="Educação">Educação</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full bg-indigo-600 text-white py-3.5 rounded-xl hover:bg-indigo-700 shadow-md"
                >
                  Adicionar Despesa
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-bold text-lg text-slate-700 flex items-center gap-2 px-1">
              <PieChart className="w-5 h-5 text-rose-500" /> Histórico
            </h3>
            {expenses.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-300 text-center text-slate-400">
                <div className="flex justify-center mb-3">
                  <Wallet className="w-12 h-12 opacity-20" />
                </div>
                <p>Nenhum registro ainda.</p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                {expenses.map((expense) => (
                  <div
                    key={expense.id}
                    className="p-4 border-b border-slate-100 last:border-0 flex justify-between items-center"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div
                        className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-white font-bold text-sm ${
                          expense.category === 'Alimentação'
                            ? 'bg-orange-400'
                            : expense.category === 'Moradia'
                            ? 'bg-indigo-400'
                            : expense.category === 'Cartão de Crédito'
                            ? 'bg-amber-500'
                            : 'bg-slate-400'
                        }`}
                      >
                        {expense.category.substring(0, 1)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 truncate">
                          {expense.description}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                              expense.person === 'p2'
                                ? 'bg-purple-100 text-purple-700'
                                : 'bg-blue-100 text-blue-700'
                            }`}
                          >
                            {expense.person === 'p2' ? names.p2 : names.p1}
                          </span>
                          <span>• {expense.category}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 pl-2">
                      <span className="font-bold text-rose-600 text-sm whitespace-nowrap">
                        -{formatMoney(expense.amount)}
                      </span>
                      <button
                        onClick={() => handleDelete(expense.id)}
                        className="p-2 text-slate-300 hover:text-rose-500"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {showInstallModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-3xl p-6 max-w-sm w-full relative shadow-2xl">
              <button
                onClick={() => setShowInstallModal(false)}
                className="absolute top-4 right-4 text-slate-400 bg-slate-100 rounded-full p-1"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="text-center mb-6 mt-2">
                <h3 className="text-xl font-bold">Instalar App</h3>
                <p className="text-slate-500 text-sm mt-2">
                  Adicione à tela inicial para usar em tela cheia.
                </p>
              </div>
              <div className="space-y-3 text-sm">
                <div className="bg-slate-50 p-3 rounded-lg">
                  🍎 iPhone: Toque em <strong>Compartilhar</strong> e{' '}
                  <strong>Adicionar à Tela de Início</strong>.
                </div>
                <div className="bg-slate-50 p-3 rounded-lg">
                  🤖 Android: Toque nos <strong>três pontos</strong> e{' '}
                  <strong>Instalar aplicativo</strong>.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
