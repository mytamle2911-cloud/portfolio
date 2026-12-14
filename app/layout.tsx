import type { Metadata } from 'next';
import '@fontsource/pinyon-script';
import './style.css';
import { PortfolioAssistant } from './portfolio-assistant';

export const metadata: Metadata = {
  title: 'Le Thi My Tam — Portfolio',
  description: 'Product Owner and Business Analyst portfolio.',
};

export default function Layout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}<PortfolioAssistant /></body></html>;
}
