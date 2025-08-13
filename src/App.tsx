import { useState, useEffect } from 'react'
import './App.scss'
import { CurrencyConverter } from './components/CurrencyConverter'
import { AdminPanel } from './components/AdminPanel'
import { fetchExchangeRatesXml, getAllCurrencies, type ExchangeRate } from './utils/exchangeRates'

interface PairCommission {
  from: string;
  to: string;
  commission: number;
}

function App() {
  const [commission, setCommission] = useState<number>(3)
  const [activeTab, setActiveTab] = useState<'converter' | 'admin'>('converter')
  const [exchangeRates, setExchangeRates] = useState<ExchangeRate[]>([])
  const [pairCommissions, setPairCommissions] = useState<PairCommission[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Get available currencies (always based on EUR from ECB)
  const currencies = exchangeRates.length > 0 
    ? getAllCurrencies(exchangeRates).map(c => c.code)
    : []

  // Fetch exchange rates from ECB XML (always EUR-based)
  const fetchRates = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const rates = await fetchExchangeRatesXml()
      setExchangeRates(rates)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch exchange rates'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  // Initial fetch
  useEffect(() => {
    fetchRates()
  }, [])

  return (
    <div className="app">
      <div className="app__background">
        <div className="app__background-element app__background-element--pink"></div>
        <div className="app__background-element app__background-element--blue"></div>
        <div className="app__background-element app__background-element--purple"></div>
        <div className="app__background-element app__background-element--indigo"></div>
      </div>

      <div className="app__content">
        <div className="app__tabs">
          <button 
            className={`app__tab ${activeTab === 'converter' ? 'app__tab--active' : ''}`}
            onClick={() => setActiveTab('converter')}
          >
            Currency Converter
          </button>
          <button 
            className={`app__tab ${activeTab === 'admin' ? 'app__tab--active' : ''}`}
            onClick={() => setActiveTab('admin')}
          >
            Admin Panel
          </button>
        </div>

        {activeTab === 'converter' && (
          <CurrencyConverter 
            commission={commission} 
            pairCommissions={pairCommissions}
            exchangeRates={exchangeRates}
            currencies={currencies}
            loading={loading}
            error={error}
          />
        )}
        
        {activeTab === 'admin' && (
          <AdminPanel 
            commission={commission}
            onCommissionChange={setCommission}
            currencies={currencies}
            pairCommissions={pairCommissions}
            onPairCommissionsChange={setPairCommissions}
          />
        )}
      </div>
    </div>
  )
}

export default App
