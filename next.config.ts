import type { NextConfig } from 'next';
const config: NextConfig = {
 reactStrictMode: true,
 devIndicators: false,
 agentRules: false,
 async redirects(){
  return [{source:'/url/id=christmas-village',destination:'/world/christmas-village',permanent:false}];
 },
};
export default config;
