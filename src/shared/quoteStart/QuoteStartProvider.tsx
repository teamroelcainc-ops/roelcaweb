import { useState } from 'react';
import type { ReactNode } from 'react';
import { QuoteStartContext } from './QuoteStartContext';
import type { QuoteStartContextValue, QuoteStartRequest, QuoteStartService } from './QuoteStartContext';

type QuoteStartProviderProps = {
  children: ReactNode;
};

const QuoteStartProvider = ({ children }: QuoteStartProviderProps) => {
  const [request, setRequest] = useState<QuoteStartRequest | null>(null);

  const value: QuoteStartContextValue = {
    request,
    startQuoteWith: (service: QuoteStartService) => {
      setRequest((current) => ({ service, requestNumber: (current?.requestNumber ?? 0) + 1 }));
    },
  };

  return <QuoteStartContext value={value}>{children}</QuoteStartContext>;
};

export default QuoteStartProvider;
