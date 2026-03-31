import { useEffect, useMemo, useState } from 'react'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowLeft,
  faArrowRight,
  faCartShopping,
  faCreditCard,
  faHeadphones,
  faKitMedical,
  faMugHot,
  faPiggyBank,
  faReceipt,
  faTv,
  faUser,
  faUtensils,
  faWallet,
  faCarSide,
} from '@fortawesome/free-solid-svg-icons'
import './App.css'

type Transaction = {
  id: string
  kind: 'payment' | 'credit'
  amount: number
  name: string
  description: string
  date: string
  pending: boolean
  authorizedUser: string
  icon: string
  status: 'completed' | 'pending'
  total: number
}

const MAX_LIMIT = 1500

const iconMap: Record<string, IconDefinition> = {
  wallet: faWallet,
  'mug-hot': faMugHot,
  'cart-shopping': faCartShopping,
  'credit-card': faCreditCard,
  'car-side': faCarSide,
  headphones: faHeadphones,
  tv: faTv,
  utensils: faUtensils,
  'piggy-bank': faPiggyBank,
  'kit-medical': faKitMedical,
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value)

const getSeasonStart = (date: Date) => {
  const year = date.getFullYear()
  const month = date.getMonth()

  if (month >= 2 && month <= 4) return new Date(year, 2, 1)
  if (month >= 5 && month <= 7) return new Date(year, 5, 1)
  if (month >= 8 && month <= 10) return new Date(year, 8, 1)
  return new Date(month <= 1 ? year - 1 : year, 11, 1)
}

const getDailyPoints = (date: Date) => {
  const oneDay = 24 * 60 * 60 * 1000
  const dayInSeason = Math.floor((date.getTime() - getSeasonStart(date).getTime()) / oneDay) + 1

  if (dayInSeason === 1) return 2
  if (dayInSeason === 2) return 3

  let prevPrev = 2
  let prev = 3

  for (let day = 3; day <= dayInSeason; day += 1) {
    const current = prevPrev + prev * 0.6
    prevPrev = prev
    prev = current
  }

  return Math.round(prev)
}

const formatPoints = (points: number) => (points > 1000 ? `${(points / 1000).toFixed(1)}K` : `${points}`)

function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)
  const [cardBalance] = useState(() => Number((Math.random() * MAX_LIMIT).toFixed(2)))

  useEffect(() => {
    const loadData = async () => {
      const response = await fetch('/transactions.json')
      const data: Transaction[] = await response.json()
      setTransactions(data.slice(0, 10))
    }

    void loadData()
  }, [])

  const availableLimit = useMemo(
    () => Math.max(0, Number((MAX_LIMIT - cardBalance).toFixed(2))),
    [cardBalance],
  )
  const dailyPoints = useMemo(() => getDailyPoints(new Date()), [])
  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    [],
  )

  if (selectedTransaction) {
    return (
      <main className="mobile-app">
        <header className="header">
          <button className="back-btn" onClick={() => setSelectedTransaction(null)}>
            <FontAwesomeIcon icon={faArrowLeft} /> Back
          </button>
          <h1>Transaction Detail</h1>
        </header>

        <section className="panel card">
          <div className="detail-row">
            <span>Transaction Name</span>
            <strong>{selectedTransaction.name}</strong>
          </div>
          <div className="detail-row">
            <span>Amount</span>
            <strong className={selectedTransaction.kind === 'payment' ? 'credit' : 'debit'}>
              {selectedTransaction.kind === 'payment' ? '+' : '-'}
              {formatCurrency(selectedTransaction.amount)}
            </strong>
          </div>
          <div className="detail-row">
            <span>Status</span>
            <strong>{selectedTransaction.status}</strong>
          </div>
          <div className="detail-row">
            <span>Total</span>
            <strong>{formatCurrency(selectedTransaction.total)}</strong>
          </div>
          <div className="detail-row">
            <span>Description</span>
            <strong>{selectedTransaction.description}</strong>
          </div>
          <div className="detail-row">
            <span>Authorized User</span>
            <strong>{selectedTransaction.authorizedUser}</strong>
          </div>
          <div className="detail-row">
            <span>Date</span>
            <strong>{selectedTransaction.date}</strong>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="mobile-app">
      <header className="header">
        <h1>Transaction List</h1>
      </header>

      <section className="summary-grid">
        <div className="summary-left">
          <section className="panel card">
            <h2>Card Balance</h2>
            <div className="balance">{formatCurrency(cardBalance)}</div>
            <p>Available limit: {formatCurrency(availableLimit)}</p>
          </section>

          <section className="panel card">
            <h2>Daily Points</h2>
            <p>Today's points: {formatPoints(dailyPoints)}</p>
            <p className="card-date">Date: {todayLabel}</p>
          </section>
        </div>

        <section className="panel card no-payment-card">
          <h2>No Payment Due</h2>
          <p>You have paid your balance.</p>
          <p className="card-date">Paid on: {todayLabel}</p>
          <span className="no-payment-icon">
            <FontAwesomeIcon icon={faArrowRight} />
          </span>
        </section>
      </section>

      <section className="panel latest">
        <h2>Latest Transactions</h2>
        <ul className="transactions">
          {transactions.map((transaction, index) => (
            <li key={transaction.id}>
              <button className="transaction-item" onClick={() => setSelectedTransaction(transaction)}>
                <span
                  className={`tx-icon ${index === 0 ? 'tx-icon-apple' : ''} ${
                    index === 1 ? 'tx-icon-apple-gradient' : ''
                  }`}
                >
                  {index === 0 || index === 1 ? (
                    <span className="apple-glyph"></span>
                  ) : (
                    <FontAwesomeIcon icon={iconMap[transaction.icon] ?? faReceipt} />
                  )}
                </span>
                <span className="tx-main">
                  <span className="tx-name">{transaction.name}</span>
                  <span className="tx-description">
                    {transaction.pending ? 'Pending - ' : ''}
                    {transaction.description}
                  </span>
                  <span className="tx-date">{transaction.date}</span>
                  <span className="tx-user">
                    <FontAwesomeIcon icon={faUser} /> {transaction.authorizedUser}
                  </span>
                </span>
                <span className={transaction.kind === 'payment' ? 'tx-amount credit' : 'tx-amount debit'}>
                  {transaction.kind === 'payment' ? '+' : '-'}
                  {formatCurrency(transaction.amount)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}

export default App
