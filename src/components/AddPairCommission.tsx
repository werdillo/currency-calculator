import { useState } from 'react';
import { CommissionInput } from './CommissionInput';
import '../styles/AddPairCommission.scss';

interface AddPairCommissionProps {
  currencies: string[];
  onAddPair: (from: string, to: string, commission: number) => void;
}

export const AddPairCommission: React.FC<AddPairCommissionProps> = ({
  currencies,
  onAddPair
}) => {
  const [newPairFrom, setNewPairFrom] = useState<string>('EUR');
  const [newPairTo, setNewPairTo] = useState<string>('USD');
  const [newPairCommission, setNewPairCommission] = useState<number>(5);
  const [isCommissionValid, setIsCommissionValid] = useState<boolean>(true);

  const handleAddPairCommission = () => {
    if (newPairFrom === newPairTo || !isCommissionValid) return;
    
    // Convert percentage to decimal for internal storage
    onAddPair(newPairFrom, newPairTo, newPairCommission / 100);
    setNewPairCommission(5);
  };

  return (
    <div className="add-pair-commission">
      <h3 className="add-pair-commission__title">Add Commission for Currency Pair</h3>
      <div className="add-pair-commission__controls">
        <div className="add-pair-commission__currency-pair">
          <select
            value={newPairFrom}
            onChange={(e) => setNewPairFrom(e.target.value)}
            className="add-pair-commission__select"
          >
            {currencies.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
          
          <span className="add-pair-commission__arrow">→</span>
          
          <select
            value={newPairTo}
            onChange={(e) => setNewPairTo(e.target.value)}
            className="add-pair-commission__select"
          >
            {currencies.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </div>

        <div className="add-pair-commission__commission-wrapper">
          <label className="add-pair-commission__commission-label">Commission</label>
          <CommissionInput
            value={newPairCommission}
            onChange={setNewPairCommission}
            onValidityChange={setIsCommissionValid}
            placeholder="Commission %"
            className="add-pair-commission__commission-input"
          />
        </div>

        <button
          onClick={handleAddPairCommission}
          className="add-pair-commission__button"
          disabled={newPairFrom === newPairTo || !isCommissionValid}
        >
          Add
        </button>
      </div>
    </div>
  );
};
