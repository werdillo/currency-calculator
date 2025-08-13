import axios from 'axios';

export interface ExchangeRate {
  currency: string;
  rate: number;
}

export interface Currency {
  code: string;
  name: string;
  country: string;
  flag: string;
}

const currencyData: Record<string, Omit<Currency, 'code'>> = {
  EUR: { name: 'Euro', country: 'European Union', flag: '🇪🇺' },
  USD: { name: 'US Dollar', country: 'United States', flag: '🇺🇸' },
  GBP: { name: 'British Pound', country: 'United Kingdom', flag: '🇬🇧' },
  JPY: { name: 'Japanese Yen', country: 'Japan', flag: '🇯🇵' },
  CHF: { name: 'Swiss Franc', country: 'Switzerland', flag: '🇨🇭' },
  CAD: { name: 'Canadian Dollar', country: 'Canada', flag: '🇨🇦' },
  AUD: { name: 'Australian Dollar', country: 'Australia', flag: '🇦🇺' },
  CNY: { name: 'Chinese Yuan', country: 'China', flag: '🇨🇳' },
  SEK: { name: 'Swedish Krona', country: 'Sweden', flag: '🇸🇪' },
  NOK: { name: 'Norwegian Krone', country: 'Norway', flag: '🇳🇴' },
  DKK: { name: 'Danish Krone', country: 'Denmark', flag: '🇩🇰' },
  PLN: { name: 'Polish Zloty', country: 'Poland', flag: '🇵🇱' },
  CZK: { name: 'Czech Koruna', country: 'Czech Republic', flag: '🇨🇿' },
  HUF: { name: 'Hungarian Forint', country: 'Hungary', flag: '🇭🇺' },
  RUB: { name: 'Russian Ruble', country: 'Russia', flag: '🇷🇺' },
  BGN: { name: 'Bulgarian Lev', country: 'Bulgaria', flag: '🇧🇬' },
  HRK: { name: 'Croatian Kuna', country: 'Croatia', flag: '🇭🇷' },
  RON: { name: 'Romanian Leu', country: 'Romania', flag: '🇷🇴' },
  ISK: { name: 'Icelandic Krona', country: 'Iceland', flag: '🇮🇸' },
  TRY: { name: 'Turkish Lira', country: 'Turkey', flag: '🇹🇷' },
  BRL: { name: 'Brazilian Real', country: 'Brazil', flag: '🇧🇷' },
  KRW: { name: 'South Korean Won', country: 'South Korea', flag: '🇰🇷' },
  SGD: { name: 'Singapore Dollar', country: 'Singapore', flag: '🇸🇬' },
  HKD: { name: 'Hong Kong Dollar', country: 'Hong Kong', flag: '🇭🇰' },
  MXN: { name: 'Mexican Peso', country: 'Mexico', flag: '🇲🇽' },
  INR: { name: 'Indian Rupee', country: 'India', flag: '🇮🇳' },
  THB: { name: 'Thai Baht', country: 'Thailand', flag: '🇹🇭' },
  MYR: { name: 'Malaysian Ringgit', country: 'Malaysia', flag: '🇲🇾' },
  ZAR: { name: 'South African Rand', country: 'South Africa', flag: '🇿🇦' },
  NZD: { name: 'New Zealand Dollar', country: 'New Zealand', flag: '🇳🇿' },
  PHP: { name: 'Philippine Peso', country: 'Philippines', flag: '🇵🇭' },
  ILS: { name: 'Israeli Shekel', country: 'Israel', flag: '🇮🇱' },
};

export const getCurrencyInfo = (code: string): Currency => {
  const info = currencyData[code];
  return {
    code,
    name: info?.name || code,
    country: info?.country || 'Unknown',
    flag: info?.flag || '💱'
  };
};

export const getAllCurrencies = (exchangeRates: ExchangeRate[]): Currency[] => {
  const allCodes = ['EUR', ...exchangeRates.map(rate => rate.currency)];
  return allCodes.map(code => getCurrencyInfo(code));
};

export const fetchExchangeRatesXml = async (): Promise<ExchangeRate[]> => {
  try {
    const isDevelopment = import.meta.env.DEV;
    const url = isDevelopment 
      ? '/api/ecb/eurofxref-daily.xml'
      : 'https://api.allorigins.win/get?url=' + encodeURIComponent('https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml'); // Use CORS proxy for production
    
    const response = await axios.get(url, {
      headers: {
        'Accept': 'application/xml, text/xml, */*'
      }
    });
    
    const xmlData = isDevelopment ? response.data : JSON.parse(response.data).contents;
    
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlData, 'text/xml');
    
    const parserError = xmlDoc.querySelector('parsererror');
    if (parserError) {
      throw new Error('XML parsing error: ' + parserError.textContent);
    }
    


    const cubeElements = xmlDoc.querySelectorAll('Cube[currency][rate]');
    const rates: ExchangeRate[] = [];
    
    cubeElements.forEach(cube => {
      const currency = cube.getAttribute('currency');
      const rateStr = cube.getAttribute('rate');
      
      if (currency && rateStr) {
        const rate = parseFloat(rateStr);
        if (!isNaN(rate)) {
          rates.push({
            currency,
            rate
          });
        }
      }
    });
    
    if (rates.length === 0) {
      throw new Error('No exchange rates found in XML response');
    }
    
    rates.sort((a, b) => a.currency.localeCompare(b.currency));
    
    return rates;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(`Failed to fetch XML exchange rates: ${error.message}`);
    }
    throw new Error(`XML parsing error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};
