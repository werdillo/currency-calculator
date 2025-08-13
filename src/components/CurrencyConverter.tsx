import { useState, useMemo } from 'react';
import { type ExchangeRate, getCurrencyInfo } from '../utils/exchangeRates';
import '../styles/CurrencyConverter.scss';

interface CurrencyConverterProps {
  commission: number;
  pairCommissions: { from: string; to: string; commission: number; }[];
  exchangeRates: ExchangeRate[];
  currencies: string[];
  loading: boolean;
  error: string | null;
}

export const CurrencyConverter: React.FC<CurrencyConverterProps> = ({ 
  commission, 
  pairCommissions, 
  exchangeRates,
  currencies,
  loading,
  error
}) => {
  const [fromCurrency, setFromCurrency] = useState<string>('EUR')
  const [toCurrency, setToCurrency] = useState<string>('USD')
  const [amount, setAmount] = useState<string>('1')

  // Memoized calculations
  const appliedCommission = useMemo(() => {
    const pairCommission = pairCommissions.find(
      p => p.from === fromCurrency && p.to === toCurrency
    )
    return pairCommission ? pairCommission.commission : commission / 100
  }, [pairCommissions, fromCurrency, toCurrency, commission])

  const convertedAmount = useMemo(() => {
    const amountNum = parseFloat(amount)
    if (isNaN(amountNum) || !exchangeRates.length) return null

    if (fromCurrency === toCurrency) {
      return amountNum - (amountNum * appliedCommission)
    }

    // Calculate cross rate using EUR as base
    let crossRate = 1;
    
    // If from currency is EUR, use direct rate
    if (fromCurrency === 'EUR') {
      const toRate = exchangeRates.find(r => r.currency === toCurrency)?.rate
      if (!toRate) return null
      crossRate = toRate
    }
    // If to currency is EUR, use inverse rate
    else if (toCurrency === 'EUR') {
      const fromRate = exchangeRates.find(r => r.currency === fromCurrency)?.rate
      if (!fromRate) return null
      crossRate = 1 / fromRate
    }
    // Both currencies are non-EUR, calculate cross rate
    else {
      const fromRate = exchangeRates.find(r => r.currency === fromCurrency)?.rate
      const toRate = exchangeRates.find(r => r.currency === toCurrency)?.rate
      if (!fromRate || !toRate) return null
      crossRate = toRate / fromRate
    }

    const amountAfterCommission = amountNum - (amountNum * appliedCommission)
    return amountAfterCommission * crossRate
  }, [amount, fromCurrency, toCurrency, exchangeRates, appliedCommission])

  // Event handlers
  const handleFromCurrencyChange = (currency: string) => {
    setFromCurrency(currency)
    // Frontend cross-rate calculation - no need to fetch new rates
  }

  const handleSwapCurrencies = () => {
    const newFromCurrency = toCurrency;
    const newToCurrency = fromCurrency;
    
    setFromCurrency(newFromCurrency);
    setToCurrency(newToCurrency);
    // Frontend cross-rate calculation - no need to fetch new rates
  }

  // Exchange rate calculation (1 unit of fromCurrency to toCurrency with commission)
  const exchangeRateDisplay = useMemo(() => {
    if (!exchangeRates.length || fromCurrency === toCurrency) return null

    // Calculate cross rate using EUR as base
    let crossRate = 1;
    
    // If from currency is EUR, use direct rate
    if (fromCurrency === 'EUR') {
      const toRate = exchangeRates.find(r => r.currency === toCurrency)?.rate
      if (!toRate) return null
      crossRate = toRate
    }
    // If to currency is EUR, use inverse rate
    else if (toCurrency === 'EUR') {
      const fromRate = exchangeRates.find(r => r.currency === fromCurrency)?.rate
      if (!fromRate) return null
      crossRate = 1 / fromRate
    }
    // Both currencies are non-EUR, calculate cross rate
    else {
      const fromRate = exchangeRates.find(r => r.currency === fromCurrency)?.rate
      const toRate = exchangeRates.find(r => r.currency === toCurrency)?.rate
      if (!fromRate || !toRate) return null
      crossRate = toRate / fromRate
    }

    const oneUnitAfterCommission = 1 - (1 * appliedCommission)
    return oneUnitAfterCommission * crossRate
  }, [fromCurrency, toCurrency, exchangeRates, appliedCommission])

  // Commission display helper
  const getCommissionDisplay = () => {
    return `${(appliedCommission * 100).toFixed(2)}%`
  }

  return (
    <div className="currency-converter">
      {/* Show loading while loading and no data */}
      {loading && currencies.length === 0 ? (
        <div className="currency-converter__loading">Loading...</div>
      ) : (
        /* Main content */
        <div className="currency-converter__content">
          <div className="currency-converter__card">
            <div className="currency-converter__header">
              <h1 className="currency-converter__header-title">
                Currency Calculator
              </h1>
              <p className="currency-converter__header-subtitle">Fast and accurate currency exchange</p>
            </div>

            <div className="currency-converter__content-inner">
              {error && <div className="currency-converter__error">{error}</div>}

              {currencies.length > 0 && (
                <>
                  {/* From Currency */}
                  <div className="currency-converter__currency-section">
                    <label className="currency-converter__currency-section-label">From</label>
                    <div className="currency-converter__currency-section-controls">
                      <select 
                        className="currency-converter__currency-section-select"
                        value={fromCurrency}
                        onChange={(e) => handleFromCurrencyChange(e.target.value)}
                      >
                        {currencies.map((currency) => {
                          const currencyInfo = getCurrencyInfo(currency);
                          return (
                            <option key={currency} value={currency}>
                              {currencyInfo.flag} {currency}
                               {/* - {currencyInfo.name} */}
                            </option>
                          );
                        })}
                      </select>
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="Amount"
                        className="currency-converter__currency-section-input"
                      />
                    </div>
                  </div>

                  {/* Swap button */}
                  <div className="currency-converter__swap">
                    <button 
                      onClick={handleSwapCurrencies} 
                      className="currency-converter__swap-button"
                      disabled={loading}
                    >
                      <span className="icon">⇅</span>
                    </button>
                  </div>

                  {/* To Currency */}
                  <div className="currency-converter__currency-section">
                    <label className="currency-converter__currency-section-label">To</label>
                    <div className="currency-converter__currency-section-controls">
                      <select 
                        className="currency-converter__currency-section-select"
                        value={toCurrency}
                        onChange={(e) => setToCurrency(e.target.value)}
                      >
                        {currencies.map((currency) => {
                          const currencyInfo = getCurrencyInfo(currency);
                          return (
                            <option key={currency} value={currency}>
                              {currencyInfo.flag} {currency}
                               {/* - {currencyInfo.name} */}
                            </option>
                          );
                        })}
                      </select>
                      <div className="currency-converter__currency-section-input currency-converter__currency-section-input--readonly">
                        {loading ? "Loading..." : convertedAmount?.toFixed(4) || '0.0000'}
                        {loading && <div className="currency-converter__loading-spinner"></div>}
                      </div>
                    </div>
                  </div>
                  {/* Exchange rate info */}
                  <div className="currency-converter__rate-info">
                    {loading ? (
                      <p className="currency-converter__rate-info-text">Loading...</p>
                    ) : (
                      <>
                        {exchangeRateDisplay !== null && (
                          <p className="currency-converter__rate-info-text">
                            1 {fromCurrency} = {exchangeRateDisplay.toFixed(4)} {toCurrency} (after commission)
                          </p>
                        )}
                        <p>Commission: {getCommissionDisplay()}</p>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
