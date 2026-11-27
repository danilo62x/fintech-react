import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ACCOUNTS, BENEFICIARIES, CARDS, TRANSACTIONS } from '@/data/mock'
import type {
  Account,
  Beneficiary,
  Card,
  Transaction,
  TransferDraft,
  TransferType,
  TxCategory,
  TxMethod,
} from '@/data/types'

const emptyDraft = (fromAccountId: string): TransferDraft => ({
  step: 0,
  type: null,
  beneficiaryId: null,
  manualKey: '',
  fromAccountId,
  amount: 0,
  description: '',
  asset: null,
})

const METHOD_BY_TYPE: Record<TransferType, TxMethod> = {
  pix: 'pix',
  ted: 'ted',
  boleto: 'boleto',
  crypto: 'crypto',
}

interface BankState {
  accounts: Account[]
  cards: Card[]
  transactions: Transaction[]
  beneficiaries: Beneficiary[]
  /** persisted in-progress transfer */
  draft: TransferDraft
  /** id of the last completed transfer (for the receipt) */
  lastReceiptId: string | null

  // ---- accounts ----
  deposit: (accountId: string, amount: number, description?: string) => void
  withdraw: (accountId: string, amount: number, description?: string) => boolean

  // ---- cards ----
  toggleCardLock: (cardId: string) => void
  createVirtualCard: (accountId: string) => Card

  // ---- beneficiaries ----
  addBeneficiary: (b: Omit<Beneficiary, 'id'>) => Beneficiary

  // ---- transactions ----
  addTransaction: (t: Omit<Transaction, 'id'>) => Transaction

  // ---- transfer wizard ----
  setDraft: (patch: Partial<TransferDraft>) => void
  resetDraft: () => void
  confirmTransfer: () => Transaction | null

  reset: () => void
}

let seq = 0
const nextId = (p: string) => `${p}-${Date.now()}-${++seq}`

export const useBankStore = create<BankState>()(
  persist(
    (set, get) => ({
      accounts: ACCOUNTS,
      cards: CARDS,
      transactions: TRANSACTIONS,
      beneficiaries: BENEFICIARIES,
      draft: emptyDraft('acc-checking'),
      lastReceiptId: null,

      deposit(accountId, amount, description = 'Depósito') {
        if (amount <= 0) return
        set({
          accounts: get().accounts.map((a) => (a.id === accountId ? { ...a, balance: a.balance + amount } : a)),
        })
        get().addTransaction({
          description,
          category: 'income',
          amount,
          currency: get().accounts.find((a) => a.id === accountId)?.currency ?? 'BRL',
          date: new Date().toISOString(),
          status: 'completed',
          method: 'ted',
          accountId,
          counterparty: 'Depósito',
        })
      },

      withdraw(accountId, amount, description = 'Saque') {
        const acc = get().accounts.find((a) => a.id === accountId)
        if (!acc || amount <= 0 || amount > acc.balance) return false
        set({
          accounts: get().accounts.map((a) => (a.id === accountId ? { ...a, balance: a.balance - amount } : a)),
        })
        get().addTransaction({
          description,
          category: 'transfer',
          amount: -amount,
          currency: acc.currency,
          date: new Date().toISOString(),
          status: 'completed',
          method: 'ted',
          accountId,
          counterparty: 'Saque',
        })
        return true
      },

      toggleCardLock(cardId) {
        set({
          cards: get().cards.map((c) =>
            c.id === cardId ? { ...c, status: c.status === 'active' ? 'locked' : 'active' } : c
          ),
        })
      },

      createVirtualCard(accountId) {
        const last4 = String(Math.floor(1000 + Math.random() * 9000))
        const card: Card = {
          id: nextId('card'),
          kind: 'virtual',
          brand: 'mastercard',
          holder: 'CLIENTE BANCO',
          last4,
          expiry: '12/30',
          limit: 3000,
          invoice: 0,
          status: 'active',
          gradient: 'from-indigo-600 via-purple-600 to-fuchsia-600',
          accountId,
        }
        set({ cards: [...get().cards, card] })
        return card
      },

      addBeneficiary(b) {
        const beneficiary: Beneficiary = { ...b, id: nextId('ben') }
        set({ beneficiaries: [beneficiary, ...get().beneficiaries] })
        return beneficiary
      },

      addTransaction(t) {
        const transaction: Transaction = { ...t, id: nextId('tx') }
        set({ transactions: [transaction, ...get().transactions] })
        return transaction
      },

      setDraft(patch) {
        set({ draft: { ...get().draft, ...patch } })
      },

      resetDraft() {
        set({ draft: emptyDraft(get().draft.fromAccountId), lastReceiptId: null })
      },

      confirmTransfer() {
        const d = get().draft
        if (!d.type || d.amount <= 0) return null
        const acc = get().accounts.find((a) => a.id === d.fromAccountId)
        if (!acc) return null

        const beneficiary = get().beneficiaries.find((b) => b.id === d.beneficiaryId)
        const counterparty = beneficiary?.name || d.manualKey || 'Destinatário'
        const category: TxCategory = d.type === 'crypto' ? 'crypto' : 'transfer'

        // debit the source account
        set({
          accounts: get().accounts.map((a) =>
            a.id === d.fromAccountId ? { ...a, balance: a.balance - d.amount } : a
          ),
        })

        const transaction = get().addTransaction({
          description: d.description || `${d.type.toUpperCase()} para ${counterparty}`,
          category,
          amount: -d.amount,
          currency: acc.currency,
          date: new Date().toISOString(),
          status: 'completed',
          method: METHOD_BY_TYPE[d.type],
          accountId: d.fromAccountId,
          counterparty,
        })

        set({ lastReceiptId: transaction.id })
        return transaction
      },

      reset() {
        set({
          accounts: ACCOUNTS,
          cards: CARDS,
          transactions: TRANSACTIONS,
          beneficiaries: BENEFICIARIES,
          draft: emptyDraft('acc-checking'),
          lastReceiptId: null,
        })
      },
    }),
    {
      name: 'fin-bank',
      // persist data + in-progress transfer draft
      partialize: (s) => ({
        accounts: s.accounts,
        cards: s.cards,
        transactions: s.transactions,
        beneficiaries: s.beneficiaries,
        draft: s.draft,
        lastReceiptId: s.lastReceiptId,
      }),
    }
  )
)
