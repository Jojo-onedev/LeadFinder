
import React, { createContext, useReducer, ReactNode } from 'react';
import { Company, EmailTemplate, ContactLog, CompanyStatus } from '../types';

interface AppState {
  companies: Company[];
  templates: EmailTemplate[];
  logs: ContactLog[];
}

type Action =
  | { type: 'ADD_COMPANIES'; payload: Company[] }
  | { type: 'UPDATE_COMPANY'; payload: Company }
  | { type: 'ADD_TEMPLATE'; payload: EmailTemplate }
  | { type: 'UPDATE_TEMPLATE'; payload: EmailTemplate }
  | { type: 'DELETE_TEMPLATE'; payload: string }
  | { type: 'ADD_LOG'; payload: ContactLog };

const initialState: AppState = {
  companies: [
      { id: '1', name: 'Boulangerie du Coin', email: 'contact@boulangeriecoin.fr', city: 'Paris', industry: 'Alimentaire', hasWebsite: null, status: CompanyStatus.Nouveau },
      { id: '2', name: 'Plomberie Martin', email: 'urgence@plomberiemartin.com', city: 'Lyon', industry: 'Artisanat', hasWebsite: true, status: CompanyStatus.Verifie },
      { id: '3', name: 'Conseil & Stratégie', email: 'info@conseil-strat.com', city: 'Marseille', industry: 'Services', hasWebsite: false, status: CompanyStatus.Contacte },
  ],
  templates: [
      { id: 't1', title: 'Prise de contact', content: 'Bonjour {{nom_entreprise}},\n\nNous avons remarqué que vous n\'aviez pas de site web. Basés à {{ville}}, nous pouvons vous aider.\n\nCordialement.' }
  ],
  logs: [],
};

const appReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'ADD_COMPANIES':
      const newCompanies = action.payload.filter(
        (newCompany) => !state.companies.some((c) => c.email === newCompany.email)
      );
      return { ...state, companies: [...state.companies, ...newCompanies] };
    case 'UPDATE_COMPANY':
      return {
        ...state,
        companies: state.companies.map((c) =>
          c.id === action.payload.id ? action.payload : c
        ),
      };
    case 'ADD_TEMPLATE':
      return { ...state, templates: [...state.templates, action.payload] };
    case 'UPDATE_TEMPLATE':
        return {
            ...state,
            templates: state.templates.map((t) =>
            t.id === action.payload.id ? action.payload : t
            ),
        };
    case 'DELETE_TEMPLATE':
        return {
            ...state,
            templates: state.templates.filter((t) => t.id !== action.payload),
        };
    case 'ADD_LOG':
      return { ...state, logs: [...state.logs, action.payload] };
    default:
      return state;
  }
};

export const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
}>({
  state: initialState,
  dispatch: () => null,
});

export const AppProvider: React.FC<{children: ReactNode}> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};
