import {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';

const WorkbenchNavigationContext = createContext({
  canGoBack: false,
  goBack: () => {},
  // Standalone page previews keep their existing hash navigation.
  navigate: (path: string) => {
    window.location.hash = path;
  },
});

/** Only entries visited during this workbench mount are eligible for Back. */
export function WorkbenchNavigationProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const action = useNavigationType();
  const navigate = useNavigate();
  const [history, setHistory] = useState({ keys: [location.key], index: 0 });
  useLayoutEffect(() => {
    setHistory(current => {
      if (current.keys[current.index] === location.key) return current;
      if (action === 'POP') {
        const index = current.keys.indexOf(location.key);
        return index < 0 ? { keys: [location.key], index: 0 } : { ...current, index };
      }
      if (action === 'REPLACE') {
        const keys = [...current.keys];
        keys[current.index] = location.key;
        return { keys, index: current.index };
      }
      return {
        keys: [...current.keys.slice(0, current.index + 1), location.key],
        index: current.index + 1,
      };
    });
  }, [location.key, action]);
  return (
    <WorkbenchNavigationContext.Provider
      value={{
        canGoBack: history.index > 0,
        goBack: () => {
          if (history.index > 0) navigate(-1);
        },
        navigate: path => navigate(path),
      }}
    >
      {children}
    </WorkbenchNavigationContext.Provider>
  );
}

export const useWorkbenchNavigation = () => useContext(WorkbenchNavigationContext);
