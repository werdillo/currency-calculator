import { useState, useEffect } from 'react';
import { AddPairCommission } from './AddPairCommission';
import { CommissionInput } from './CommissionInput';
import '../styles/AdminPanel.scss';

interface AdminPanelProps {
  commission: number;
  onCommissionChange: (commission: number) => void;
  currencies: string[];
  pairCommissions: PairCommission[];
  onPairCommissionsChange: (pairCommissions: PairCommission[]) => void;
}

interface PairCommission {
  from: string;
  to: string;
  commission: number;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ 
  commission, 
  onCommissionChange, 
  currencies,
  pairCommissions,
  onPairCommissionsChange
}) => {
  const [localCommission, setLocalCommission] = useState<number>(commission);
  const [isCommissionValid, setIsCommissionValid] = useState<boolean>(true);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);

  // Update local commission when prop changes
  useEffect(() => {
    setLocalCommission(commission);
    setHasUnsavedChanges(false);
  }, [commission]);

  const handleLocalCommissionChange = (newCommission: number) => {
    setLocalCommission(newCommission);
    setHasUnsavedChanges(newCommission !== commission);
  };

  const handleSaveGlobalCommission = () => {
    if (isCommissionValid) {
      onCommissionChange(localCommission);
      setHasUnsavedChanges(false);
    }
  };

  const handleAddPairCommission = (from: string, to: string, commission: number) => {
    const pairKey = `${from}-${to}`;
    const existingIndex = pairCommissions.findIndex(
      p => `${p.from}-${p.to}` === pairKey
    );

    if (existingIndex >= 0) {
      // Update existing pair
      const updated = [...pairCommissions];
      updated[existingIndex].commission = commission;
      onPairCommissionsChange(updated);
    } else {
      // Add new pair
      onPairCommissionsChange([
        ...pairCommissions,
        {
          from,
          to,
          commission
        }
      ]);
    }
  };

  const handleRemovePairCommission = (index: number) => {
    onPairCommissionsChange(pairCommissions.filter((_, i) => i !== index));
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel__card">
        <div className="admin-panel__header">
          <h1 className="admin-panel__header-title">
            <span className="icon">⚙️</span>
            Admin Panel
          </h1>
          <p className="admin-panel__header-subtitle">Manage currency exchange commissions</p>
        </div>

        <div className="admin-panel__content">
          {/* Global Commission */}
          <div className="admin-panel__section">
            <h2 className="admin-panel__section-title">Global Commission</h2>
            <div className="admin-panel__section-content">
              <div className="admin-panel__input-group">
                <div className="admin-panel__commission-controls">
                  <CommissionInput
                    value={localCommission}
                    onChange={handleLocalCommissionChange}
                    onValidityChange={setIsCommissionValid}
                    placeholder="3.00"
                  />
                  <button
                    onClick={handleSaveGlobalCommission}
                    className={`admin-panel__button admin-panel__button--save ${hasUnsavedChanges && isCommissionValid ? 'admin-panel__button--active' : ''}`}
                    disabled={!hasUnsavedChanges || !isCommissionValid}
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Pair-specific Commissions */}
          <div className="admin-panel__section">
            <h2 className="admin-panel__section-title">Currency Pair Commissions</h2>
            
            {/* Add new pair commission */}
            <AddPairCommission
              currencies={currencies}
              onAddPair={handleAddPairCommission}
            />

            {/* Existing pair commissions */}
            <div className="admin-panel__pair-list">
              {pairCommissions.length > 0 ? (
                pairCommissions.map((pair, index) => (
                  <div key={`${pair.from}-${pair.to}`} className="admin-panel__pair-item">
                    <div className="admin-panel__pair-info">
                      <span className="admin-panel__pair-name">
                        {pair.from} → {pair.to}
                      </span>
                      <span className="admin-panel__pair-commission">
                        {(pair.commission * 100).toFixed(2)}%
                      </span>
                    </div>
                    <button
                      onClick={() => handleRemovePairCommission(index)}
                      className="admin-panel__button admin-panel__button--remove"
                    >
                      <span className="icon">Remove</span>
                    </button>
                  </div>
                ))
              ) : (
                <div className="admin-panel__empty">
                  <p>No specific currency pair commissions set</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
