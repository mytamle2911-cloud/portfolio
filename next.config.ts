import type { NextConfig } from 'next';

const config: NextConfig = {
  outputFileTracingIncludes: {
    '/api/portfolio-assistant': ['./knowledge-base/**/*.md', './knowledge-base/approved-faq-bank.json'],
  },
};

export default config;
